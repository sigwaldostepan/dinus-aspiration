import { Elysia, t } from "elysia";
import { optionalSession, requireSession } from "../auth";
import { AspirationEngagementModel } from "./model";
import type { PublishedListQuery } from "./repository";
import { AspirationEngagementService } from "./service";

export const aspirationEngagement = new Elysia({ prefix: "/aspirations" })
	.use(optionalSession("web"))
	.get(
		"/published",
		({ query }) =>
			AspirationEngagementService.listPublished({
				q: query.q?.trim() || undefined,
				categoryIds: [query.categoryId].flat().filter(Boolean) as string[],
				handling: [query.handling]
					.flat()
					.filter(Boolean) as PublishedListQuery["handling"],
				sort: query.sort ?? "newest",
				page: query.page ?? 1,
				pageSize: query.pageSize ?? 10,
			}),
		{
			query: AspirationEngagementModel.publishedQuery,
			response: { 200: AspirationEngagementModel.published },
		},
	)
	.get(
		"/:id",
		({ params, viewerId }) =>
			AspirationEngagementService.detail(params.id, viewerId),
		{
			params: AspirationEngagementModel.idParams,
			response: {
				200: AspirationEngagementModel.detail,
				404: AspirationEngagementModel.message,
			},
		},
	)
	.get(
		"/:id/comments",
		({ params, viewerId }) =>
			AspirationEngagementService.listComments(params.id, viewerId),
		{
			params: AspirationEngagementModel.idParams,
			response: {
				200: AspirationEngagementModel.comments,
				404: AspirationEngagementModel.message,
			},
		},
	)
	.get(
		"/:id/responses",
		({ params }) => AspirationEngagementService.listResponses(params.id),
		{
			params: AspirationEngagementModel.idParams,
			response: {
				200: AspirationEngagementModel.responses,
				404: AspirationEngagementModel.message,
			},
		},
	)
	.use(requireSession("web"))
	.post(
		"/:id/votes",
		({ params, session }) =>
			AspirationEngagementService.toggleVote(params.id, session.id),
		{
			params: AspirationEngagementModel.idParams,
			response: {
				200: AspirationEngagementModel.voteState,
				401: AspirationEngagementModel.message,
				404: AspirationEngagementModel.message,
			},
		},
	)
	.post(
		"/:id/comments",
		async ({ params, body, session, set }) => {
			set.status = 201;
			return AspirationEngagementService.createComment(
				params.id,
				session.id,
				body,
			);
		},
		{
			params: AspirationEngagementModel.idParams,
			body: AspirationEngagementModel.createComment,
			response: {
				201: t.Object({ id: t.String() }),
				401: AspirationEngagementModel.message,
				404: AspirationEngagementModel.message,
				422: AspirationEngagementModel.message,
			},
		},
	)
	.post(
		"/comments/:commentId/likes",
		({ params, session }) =>
			AspirationEngagementService.toggleCommentLike(
				params.commentId,
				session.id,
			),
		{
			params: AspirationEngagementModel.commentParams,
			response: {
				200: AspirationEngagementModel.commentLikeState,
				401: AspirationEngagementModel.message,
				404: AspirationEngagementModel.message,
			},
		},
	);
