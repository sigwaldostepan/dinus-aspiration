import { like } from "drizzle-orm";
import { db } from "../../src/infra/database/database";
import {
	aspirationCategories,
	users,
} from "../../src/infra/database/schema";
import { AuthService } from "../../src/modules/auth/service";

export const RUN_ID = crypto.randomUUID().slice(0, 8);

export const SETUP_TIMEOUT_MS = 30_000;

export const WEB_COOKIE = "dinus_aspiration_session";
export const ADMIN_COOKIE = "dinus_aspiration_admin_session";

export async function createUser(label: string, role: "user" | "admin" = "user") {
	const [row] = await db
		.insert(users)
		.values({
			email: `${label}-${RUN_ID}@example.com`,
			name: `${label} ${RUN_ID}`,
			role,
			passwordHash: "unused",
		})
		.returning({ id: users.id });
	return row.id;
}

export async function webCookieFor(userId: string) {
	return `${WEB_COOKIE}=${await AuthService.createSession("web", userId, true)}`;
}

export async function adminCookieFor(userId: string) {
	return `${ADMIN_COOKIE}=${await AuthService.createSession("admin", userId, true)}`;
}

export async function createCategory(label: string, active = true) {
	const [row] = await db
		.insert(aspirationCategories)
		.values({
			name: `${label} ${RUN_ID}`,
			slug: `${label}-${RUN_ID}`.toLowerCase(),
			active,
		})
		.returning({ id: aspirationCategories.id });
	return row.id;
}

export async function cleanupRun() {
	await db.delete(users).where(like(users.email, `%-${RUN_ID}@example.com`));
	await db
		.delete(aspirationCategories)
		.where(like(aspirationCategories.slug, `%${RUN_ID}%`));
}
