import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

if (existsSync(".env")) process.loadEnvFile(".env");

const ADMIN_URL = "http://localhost:3002";
const API_URL = "http://localhost:3001";

export default defineConfig({
	testDir: "./e2e",
	fullyParallel: false,
	workers: 1,
	reporter: "list",
	use: {
		baseURL: ADMIN_URL,
		trace: "retain-on-failure",
	},
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	webServer: [
		{
			command: "bun run --filter api dev",
			cwd: "../..",
			url: `${API_URL}/health`,
			reuseExistingServer: true,
			timeout: 120_000,
		},
		{
			command: "bun run dev",
			url: ADMIN_URL,
			reuseExistingServer: true,
			timeout: 120_000,
		},
	],
});
