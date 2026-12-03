import { app } from "../../src/app";
import { env } from "../../src/infra/config/env";

// Port 0 asks the OS for a free port, so suites never collide with a running dev server.
const server = app.listen(0);

export const BASE_URL = `http://localhost:${server.server?.port}`;
export const ALLOWED_ORIGIN = env.CORS_ORIGIN[0];

export function stopServer() {
	return server.stop(true);
}
