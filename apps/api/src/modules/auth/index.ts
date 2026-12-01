import { Elysia, status, type Cookie } from "elysia";
import { env } from "../../infra/config/env";
import { AuthModel } from "./model";
import { AuthService } from "./service";
import { ttlFor, type SessionApp } from "./token";

const COOKIE_NAME: Record<SessionApp, string> = {
	web: "dinus_aspiration_session",
	admin: "dinus_aspiration_admin_session",
};

type CookieJar = Record<string, Cookie<unknown>>;

function readToken(cookie: CookieJar, app: SessionApp): string | undefined {
	const value = cookie[COOKIE_NAME[app]]?.value;
	return typeof value === "string" && value.length > 0 ? value : undefined;
}

function setSessionCookie(
	cookie: CookieJar,
	app: SessionApp,
	token: string,
	remember: boolean,
) {
	cookie[COOKIE_NAME[app]].set({
		value: token,
		httpOnly: true,
		secure: env.IS_PROD,
		sameSite: "lax",
		path: "/",
		...(remember ? { maxAge: ttlFor(app) / 1000 } : {}),
	});
}

function clientIp(request: Request): string {
	const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
	return request.headers.get("x-nf-client-connection-ip") ?? forwarded ?? "unknown";
}

function authRoutes(app: SessionApp, prefix: string) {
	return new Elysia({ name: `auth-${app}`, prefix })
		.onBeforeHandle(({ request }) => {
			if (request.method === "GET" || request.method === "HEAD") return;
			const origin = request.headers.get("origin");
			if (origin && !env.CORS_ORIGIN.includes(origin))
				throw status(403, { message: "Origin tidak diizinkan." });
		})
		.post(
			"/login",
			async ({ body, cookie }) => {
				const { token, user } = await AuthService.login(app, body);
				setSessionCookie(cookie, app, token, body.remember ?? true);
				return { user };
			},
			{
				body: AuthModel.login,
				response: {
					200: AuthModel.session,
					401: AuthModel.message,
					403: AuthModel.message,
					429: AuthModel.message,
				},
			},
		)
		.post("/logout", async ({ cookie, set }) => {
			await AuthService.logout(readToken(cookie, app));
			cookie[COOKIE_NAME[app]].remove();
			set.status = 204;
		})
		.get(
			"/me",
			async ({ cookie }) => {
				const token = readToken(cookie, app);
				const session = await AuthService.resolve(app, token);
				if (!session || !token) throw status(401, { message: "Belum masuk." });

				if (session.expiresAt)
					setSessionCookie(cookie, app, token, session.remember);

				return { user: session.user };
			},
			{
				response: {
					200: AuthModel.session,
					401: AuthModel.message,
				},
			},
		);
}

export const auth = authRoutes("web", "/auth").post(
	"/register",
	async ({ body, cookie, request, set }) => {
		const { token, user } = await AuthService.register(body, clientIp(request));
		setSessionCookie(cookie, "web", token, true);
		set.status = 201;
		return { user };
	},
	{
		body: AuthModel.register,
		response: {
			201: AuthModel.session,
			409: AuthModel.message,
			422: AuthModel.message,
			429: AuthModel.message,
		},
	},
);
export const adminAuth = authRoutes("admin", "/admin/auth");

// Resolves the signed-in user when present; anonymous requests get `viewerId: undefined`.
export function optionalSession(app: SessionApp) {
	return new Elysia({ name: `optional-session-${app}` })
		.resolve(async ({ cookie }) => {
			const session = await AuthService.resolve(app, readToken(cookie, app));
			return { viewerId: session?.user.id };
		})
		.as("scoped");
}

// Mount with .use(requireSession("web")) on any module that needs a signed-in user.
export function requireSession(app: SessionApp, role?: "admin") {
	return new Elysia({
		name: `session-guard-${app}${role ? `-${role}` : ""}`,
	})
		.resolve(async ({ cookie }) => {
			const session = await AuthService.resolve(app, readToken(cookie, app));
			if (!session) throw status(401, { message: "Belum masuk." });
			if (role && session.user.role !== role)
				throw status(403, { message: "Akses ditolak." });
			return { session: session.user };
		})
		.as("scoped");
}
