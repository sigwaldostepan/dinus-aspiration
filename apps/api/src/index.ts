import { app } from "./app";
import "./infra/config/env";
import { runMigrations } from "./infra/database/migrate";

await runMigrations();

const server = app.listen(process.env.PORT ?? 3001);

console.log(
  `🦊 Elysia is running at ${server.server?.hostname}:${server.server?.port}`
);
