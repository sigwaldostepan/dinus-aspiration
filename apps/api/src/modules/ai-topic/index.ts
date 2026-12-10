import { createHash, timingSafeEqual } from "node:crypto";
import { Elysia, status, t } from "elysia";
import { env } from "../../infra/config/env";
import { requireSession } from "../auth";
import { AiTopicModel } from "./model";
import { AiTopicService } from "./service";

function isValidBearerToken(header: string | undefined, secret: string) {
	if (!header) return false;
	const match = /^Bearer\s+(.+)$/i.exec(header);
	if (!match) return false;
	const expected = createHash("sha256").update(secret).digest();
	const actual = createHash("sha256").update(match[1]).digest();
	return timingSafeEqual(actual, expected);
}

export const aiTopic = new Elysia({ prefix: "/topics" })
	.get(
		"/",
		({ query }) => AiTopicService.listTopTopics(query.period, query.date),
		{
			query: AiTopicModel.query,
			response: { 200: AiTopicModel.list },
		},
	)
	.get(
		"/:id",
		({ params, query }) =>
			AiTopicService.getTopicDetail(params.id, query.period, query.date),
		{
			params: AiTopicModel.params,
			query: AiTopicModel.query,
			response: {
				200: AiTopicModel.detail,
				404: AiTopicModel.message,
			},
		},
	);

export const adminTopic = new Elysia({ prefix: "/admin/topics" })
	.use(requireSession("admin", "admin"))
	.patch(
		"/:id",
		async ({ params, body, set }) => {
			await AiTopicService.updateDescription(params.id, body.description);
			set.status = 204;
		},
		{
			params: AiTopicModel.params,
			body: AiTopicModel.updateDescription,
			response: {
				204: t.Void(),
				401: AiTopicModel.message,
				403: AiTopicModel.message,
				404: AiTopicModel.message,
				422: AiTopicModel.message,
			},
		},
	);

export const internalTopic = new Elysia({ prefix: "/internal/topics" })
	.onBeforeHandle(({ headers }) => {
		if (!env.TOPIC_WORKER_SECRET) {
			return status(503, {
				message: "TOPIC_WORKER_SECRET belum dikonfigurasi.",
			});
		}
		if (!isValidBearerToken(headers.authorization, env.TOPIC_WORKER_SECRET)) {
			return status(401, { message: "Unauthorized." });
		}
	})
	.post(
		"/run",
		({ set }) => {
			const result = AiTopicService.triggerBatch();
			set.status = 202;
			return result;
		},
		{
			response: {
				202: AiTopicModel.triggerResponse,
				401: AiTopicModel.message,
				503: AiTopicModel.message,
			},
		},
	)
	.get(
		"/status",
		() => AiTopicService.getWorkerStatus(),
		{
			response: {
				200: AiTopicModel.workerStatusResponse,
				401: AiTopicModel.message,
				503: AiTopicModel.message,
			},
		},
	);
