import { app } from "./app";
import "./infra/config/env";
import { runMigrations } from "./infra/database/migrate";
import { logger } from "./infra/logger/logger";

await runMigrations();

const server = app.listen(process.env.PORT ?? 3001);

logger.info(
	{
		hostname: server.server?.hostname,
		port: server.server?.port,
	},
	"Elysia server listening",
);
