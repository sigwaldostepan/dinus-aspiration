import { runMigrations } from "../src/infra/database/migrate";

await runMigrations();
console.log("Migrations applied.");
