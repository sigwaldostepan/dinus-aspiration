import { ALLOWED_ORIGIN, BASE_URL } from "./server";

type Options = {
	body?: unknown;
	cookie?: string;
	origin?: string;
};

// Each run gets its own client IP so per-IP rate limits (register) don't leak between runs.
const CLIENT_IP = `10.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;

// Sends the allowed origin on writes, as a browser would for a same-site app.
export async function call(method: string, path: string, options: Options = {}) {
	const headers: Record<string, string> = { "x-forwarded-for": CLIENT_IP };
	if (options.body !== undefined) headers["content-type"] = "application/json";
	if (options.cookie) headers.cookie = options.cookie;
	if (method !== "GET") headers.origin = options.origin ?? ALLOWED_ORIGIN;

	return fetch(`${BASE_URL}${path}`, {
		method,
		headers,
		body: options.body === undefined ? undefined : JSON.stringify(options.body),
		redirect: "manual",
	});
}

export function cookieFrom(res: Response, name: string) {
	const header = res.headers.getSetCookie().find((c) => c.startsWith(`${name}=`));
	return header?.split(";")[0];
}
