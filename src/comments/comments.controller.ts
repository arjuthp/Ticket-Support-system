import type { CommentsService } from "./comments.service";
import { NotFoundError } from "../shared/errors/domain-errors";

/**
 * 🎮 Comments Controller Class
 * 
 * Handles HTTP logic for comment operations, delegating to CommentsService.
 * Relies on the global error middleware.
 */
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  handleGetComments = async ({ params, user }: any) => {
    const list = await this.commentsService.getCommentsForTicket(params.ticketId, user);
    return {
      success: true,
      data: list,
    };
  };

  handleCreateComment = async ({ params, body, user }: any) => {
    const comment = await this.commentsService.addCommentToTicket(params.ticketId, user, body);
    return {
      success: true,
      message: "Comment added successfully",
      data: comment,
    };
  };

  handleDeleteComment = async ({ params, user }: any) => {
    const deleted = await this.commentsService.deleteComment(params.id, user);
    if (!deleted) {
      throw new NotFoundError("Comment not found");
    }
    return {
      success: true,
      message: "Comment deleted successfully",
    };
  };
}
