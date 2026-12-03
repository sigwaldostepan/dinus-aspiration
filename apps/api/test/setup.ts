export {};

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
if (!testDatabaseUrl) throw new Error("TEST_DATABASE_URL is required to run API tests.");

const databaseName = new URL(testDatabaseUrl).pathname.replace(/^\//, "");
if (!/test/i.test(databaseName))
	throw new Error(`Refusing to run tests against "${databaseName}": the database name must contain "test".`);

// Imported after the override: env.ts reads process.env when it loads.
process.env.DATABASE_URL = testDatabaseUrl;
const { runMigrations } = await import("../src/infra/database/migrate");
await runMigrations();
