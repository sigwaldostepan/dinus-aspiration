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
	.get("/:id", async ({ params }) => AdminAspirationService.detail(params.id), {
		params: AdminAspirationModel.idParams,
		response: {
			200: AdminAspirationModel.detail,
			401: AdminAspirationModel.message,
			403: AdminAspirationModel.message,
			404: AdminAspirationModel.message,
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
				422: AdminAspirationModel.message,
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
	)
	.patch(
		"/:id/handling",
		async ({ body, params, session, set }) => {
			await AdminAspirationService.updateHandling(
				params.id,
				body.handlingStatus,
				session.id,
			);
			set.status = 204;
		},
		{
			params: AdminAspirationModel.idParams,
			body: AdminAspirationModel.handling,
			response: {
				204: t.Void(),
				401: AdminAspirationModel.message,
				403: AdminAspirationModel.message,
				404: AdminAspirationModel.message,
				422: AdminAspirationModel.message,
			},
		},
	)
	.put(
		"/:id/response",
		async ({ body, params, session, set }) => {
			await AdminAspirationService.saveOfficialResponse(
				params.id,
				body.text,
				session.id,
			);
			set.status = 204;
		},
		{
			params: AdminAspirationModel.idParams,
			body: AdminAspirationModel.officialResponse,
			response: {
				204: t.Void(),
				401: AdminAspirationModel.message,
				403: AdminAspirationModel.message,
				404: AdminAspirationModel.message,
				422: AdminAspirationModel.message,
			},
		},
	);
