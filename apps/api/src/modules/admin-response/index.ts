import { Elysia } from "elysia";
import { requireSession } from "../auth";
import { AdminResponseModel } from "./model";
import { AdminResponseService } from "./service";

export const adminResponse = new Elysia({ prefix: "/admin/responses" })
	.use(requireSession("admin", "admin"))
	.get("/", ({ query }) => AdminResponseService.list(query), {
		query: AdminResponseModel.listQuery,
		response: {
			200: AdminResponseModel.list,
			401: AdminResponseModel.message,
			403: AdminResponseModel.message,
		},
	})
	.get("/summary", () => AdminResponseService.summary(), {
		response: {
			200: AdminResponseModel.summary,
			401: AdminResponseModel.message,
			403: AdminResponseModel.message,
		},
	})
	.get(
		"/activity",
		({ query }) => AdminResponseService.activity(query.limit ?? 5),
		{
			query: AdminResponseModel.activityQuery,
			response: {
				200: AdminResponseModel.activity,
				401: AdminResponseModel.message,
				403: AdminResponseModel.message,
			},
		},
	);
