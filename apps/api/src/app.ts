import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { env } from "./infra/config/env";
import { adminAspiration } from "./modules/admin-aspiration";
import { adminCategory } from "./modules/admin-category";
import { adminResponse } from "./modules/admin-response";
import { adminAuth, auth } from "./modules/auth";
import { aspiration } from "./modules/aspiration";
import { aspirationEngagement } from "./modules/aspiration-engagement";
import { health } from "./modules/health";

export const app = new Elysia()
	.use(cors({ origin: env.CORS_ORIGIN }))
	.get("/", () => "Hello Elysia")
	.use(health)
	.use(auth)
	.use(adminAuth)
	.use(aspiration)
	.use(aspirationEngagement)
	.use(adminAspiration)
	.use(adminCategory)
	.use(adminResponse);
