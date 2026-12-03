import { Elysia, t } from "elysia";
import { requireSession } from "../auth";
import { AiTopicModel } from "./model";
import { AiTopicService } from "./service";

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
