import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "../config/env";
import * as schema from "./schema";

// Supabase transaction pooler (port 6543) does not support prepared statements.
const client = postgres(env.DATABASE_URL, { prepare: false });

export const db = drizzle({ client, schema });
export const dbClient = client;

export async function tryWithAdvisoryLock<T>(
	lockKey: number,
	fn: () => Promise<T>,
): Promise<{ acquired: true; result: T } | { acquired: false }> {
	// Transaction-level lock: released automatically when the transaction ends,
	// and safe behind the Supabase transaction pooler.
	return dbClient.begin(async (tx) => {
		const [lock] = await tx<{ locked: boolean }[]>`
			select pg_try_advisory_xact_lock(${lockKey}) as locked
		`;
		if (!lock?.locked) return { acquired: false };
		return { acquired: true, result: await fn() };
	});
}
