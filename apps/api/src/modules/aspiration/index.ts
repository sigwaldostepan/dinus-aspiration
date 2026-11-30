import { Elysia, t } from "elysia";
import { requireSession } from "../auth";
import { AspirationModel } from "./model";
import { AspirationService } from "./service";

export const aspiration = new Elysia({ prefix: "/aspirations" })
	.get(
		"/categories",
		() => AspirationService.listCategories(),
		{ response: { 200: AspirationModel.categories } },
	)
	.use(requireSession("web"))
	.post(
		"/",
		async ({ body, session, set }) => {
			set.status = 201;
			return AspirationService.create(session.id, body);
		},
		{
			body: AspirationModel.create,
			response: {
				201: AspirationModel.createResponse,
				401: AspirationModel.message,
				422: AspirationModel.message,
			},
		},
	)
	.post(
		"/attachments/:id/confirm",
		async ({ params, session, set }) => {
			await AspirationService.confirmUpload(session.id, params.id);
			set.status = 204;
		},
		{
			params: AspirationModel.confirmParams,
			response: {
				204: t.Void(),
				401: AspirationModel.message,
				404: AspirationModel.message,
				409: AspirationModel.message,
			},
		},
	)
	.get(
		"/mine",
		({ session }) => AspirationService.listMine(session.id),
		{
			response: {
				200: AspirationModel.list,
				401: AspirationModel.message,
			},
		},
	);
