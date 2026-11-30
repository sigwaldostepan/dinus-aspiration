import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { env } from "../config/env";

export async function runMigrations() {
	const client = postgres(env.DATABASE_URL, { prepare: false, max: 1 });
	try {
		await migrate(drizzle({ client }), { migrationsFolder: "./drizzle" });
	} finally {
		await client.end();
	}
}
