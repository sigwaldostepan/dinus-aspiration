import { Elysia, t } from "elysia";
import { requireSession } from "../auth";
import { AdminAspirationModel } from "./model";
import { AdminAspirationService } from "./service";

export const adminAspiration = new Elysia({ prefix: "/admin/aspirations" })
	.use(requireSession("admin", "admin"))
	.get("/", ({ query }) => AdminAspirationService.list(query), {
		query: AdminAspirationModel.listQuery,
		response: {
			200: AdminAspirationModel.list,
			401: AdminAspirationModel.message,
			403: AdminAspirationModel.message,
		},
	})
	.post(
		"/:id/approve",
		async ({ params, set }) => {
			await AdminAspirationService.approve(params.id);
			set.status = 204;
		},
		{
			params: AdminAspirationModel.idParams,
			response: {
				204: t.Void(),
				401: AdminAspirationModel.message,
				403: AdminAspirationModel.message,
				404: AdminAspirationModel.message,
			},
		},
	)
	.post(
		"/:id/reject",
		async ({ body, params, set }) => {
			await AdminAspirationService.reject(params.id, body.reason);
			set.status = 204;
		},
		{
			params: AdminAspirationModel.idParams,
			body: AdminAspirationModel.reject,
			response: {
				204: t.Void(),
				401: AdminAspirationModel.message,
				403: AdminAspirationModel.message,
				404: AdminAspirationModel.message,
				422: AdminAspirationModel.message,
			},
		},
	);
