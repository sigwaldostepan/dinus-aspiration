import { Elysia, t } from "elysia";
import { requireSession } from "../auth";
import { AdminCategoryModel } from "./model";
import { AdminCategoryService } from "./service";

export const adminCategory = new Elysia({ prefix: "/admin/categories" })
	.use(requireSession("admin", "admin"))
	.get("/", () => AdminCategoryService.list(), {
		response: {
			200: AdminCategoryModel.list,
			401: AdminCategoryModel.message,
			403: AdminCategoryModel.message,
		},
	})
	.post(
		"/",
		async ({ body, set }) => {
			set.status = 201;
			return AdminCategoryService.create(body);
		},
		{
			body: AdminCategoryModel.create,
			response: {
				201: AdminCategoryModel.category,
				401: AdminCategoryModel.message,
				403: AdminCategoryModel.message,
				409: AdminCategoryModel.message,
				422: AdminCategoryModel.message,
			},
		},
	)
	.patch(
		"/:id",
		({ body, params }) => AdminCategoryService.update(params.id, body),
		{
			params: AdminCategoryModel.idParams,
			body: AdminCategoryModel.update,
			response: {
				200: AdminCategoryModel.category,
				401: AdminCategoryModel.message,
				403: AdminCategoryModel.message,
				404: AdminCategoryModel.message,
			},
		},
	)
	.patch(
		"/:id/active",
		async ({ body, params, set }) => {
			await AdminCategoryService.setActive(params.id, body.active);
			set.status = 204;
		},
		{
			params: AdminCategoryModel.idParams,
			body: AdminCategoryModel.active,
			response: {
				204: t.Void(),
				401: AdminCategoryModel.message,
				403: AdminCategoryModel.message,
				404: AdminCategoryModel.message,
			},
		},
	)
	.delete(
		"/:id",
		async ({ params, set }) => {
			await AdminCategoryService.remove(params.id);
			set.status = 204;
		},
		{
			params: AdminCategoryModel.idParams,
			response: {
				204: t.Void(),
				401: AdminCategoryModel.message,
				403: AdminCategoryModel.message,
				404: AdminCategoryModel.message,
				409: AdminCategoryModel.message,
			},
		},
	)
	.post(
		"/:id/merge",
		({ body, params }) => AdminCategoryService.merge(params.id, body.targetId),
		{
			params: AdminCategoryModel.idParams,
			body: AdminCategoryModel.merge,
			response: {
				200: AdminCategoryModel.mergeResponse,
				401: AdminCategoryModel.message,
				403: AdminCategoryModel.message,
				404: AdminCategoryModel.message,
				422: AdminCategoryModel.message,
			},
		},
	);
