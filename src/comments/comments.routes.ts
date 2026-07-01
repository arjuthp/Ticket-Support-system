import { Elysia } from "elysia";
import type { CommentsController } from "./comments.controller";
import { requireAuth } from "../auth/auth.middleware";
import {
  CreateCommentSchema,
  CommentIdParamSchema,
  TicketIdParamSchema,
} from "./comments.validator";

export const commentsRoutes = (commentsController: CommentsController) =>
  new Elysia({ prefix: "/comments" })
    .use(requireAuth)
    .get("/ticket/:ticketId", commentsController.handleGetComments, {
      params: TicketIdParamSchema,
      detail: {
        tags: ["Comments"],
        summary: "Get comments for a specific ticket",
        security: [{ bearerAuth: [] }],
      },
    })
    .post("/ticket/:ticketId", commentsController.handleCreateComment, {
      params: TicketIdParamSchema,
      body: CreateCommentSchema,
      detail: {
        tags: ["Comments"],
        summary: "Add comment to a specific ticket",
        security: [{ bearerAuth: [] }],
      },
    })
    .delete("/:id", commentsController.handleDeleteComment, {
      params: CommentIdParamSchema,
      detail: {
        tags: ["Comments"],
        summary: "Delete comment",
        security: [{ bearerAuth: [] }],
      },
    });
