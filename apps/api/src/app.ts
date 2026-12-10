import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { env } from "./infra/config/env";
import { httpLogger } from "./infra/logger/middleware";
import { adminAnalytics } from "./modules/admin-analytics";
import { adminAspiration } from "./modules/admin-aspiration";
import { adminCategory } from "./modules/admin-category";
import { adminResponse } from "./modules/admin-response";
import { adminAuth, auth } from "./modules/auth";
import { aspiration } from "./modules/aspiration";
import { adminTopic, aiTopic, internalTopic } from "./modules/ai-topic";
import { aspirationEngagement } from "./modules/aspiration-engagement";
import { health } from "./modules/health";

export const app = new Elysia()
	.use(httpLogger)
	.use(cors({ origin: env.CORS_ORIGIN }))
	.get("/", () => "Hello Elysia")
	.use(health)
	.use(auth)
	.use(adminAuth)
	.use(aspiration)
	.use(aspirationEngagement)
	.use(aiTopic)
	.use(adminTopic)
	.use(internalTopic)
	.use(adminAspiration)
	.use(adminAnalytics)
	.use(adminCategory)
	.use(adminResponse);
