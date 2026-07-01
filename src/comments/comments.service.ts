import type { ICommentsRepository } from "./interfaces/comments-repository.interface";
import type { TicketsService } from "../tickets/tickets.service";
import type { CreateCommentInput } from "./comments.types";
import { ROLES } from "../shared/constants/roles";
import { NotFoundError, ForbiddenError } from "../shared/errors/domain-errors";

/**
 * 🔧 Comments Service Layer Class
 * 
 * Handles comments business logic, injecting repository and tickets service dependencies.
 */
export class CommentsService {
  constructor(
    private readonly commentsRepository: ICommentsRepository,
    private readonly ticketsService: TicketsService
  ) {}

  async getCommentsForTicket(ticketId: number, user: any) {
    // 1. Fetch ticket to verify it exists
    const ticket = await this.ticketsService.getTicketById(ticketId);
    if (!ticket) {
      throw new NotFoundError("Ticket not found");
    }

    // 2. Ownership check: Regular users can only see comments on their own tickets
    if (user.roleId === ROLES.USER && ticket.createdBy !== user.userId) {
      throw new ForbiddenError("You do not have access to this ticket's comments");
    }

    // 3. Staff check: Regular users cannot see internal comments
    const includeInternal = user.roleId !== ROLES.USER;

    return await this.commentsRepository.findCommentsByTicketId(ticketId, includeInternal);
  }

  async addCommentToTicket(ticketId: number, user: any, data: CreateCommentInput) {
    // 1. Fetch ticket
    const ticket = await this.ticketsService.getTicketById(ticketId);
    if (!ticket) {
      throw new NotFoundError("Ticket not found");
    }

    // 2. Ownership check: Regular users can only comment on their own tickets
    if (user.roleId === ROLES.USER && ticket.createdBy !== user.userId) {
      throw new ForbiddenError("You cannot comment on this ticket");
    }

    // 3. Internal notes guard: Force isInternal to false for regular users
    const isInternal = user.roleId === ROLES.USER ? false : !!data.isInternal;

    return await this.commentsRepository.createComment({
      ticketId,
      userId: user.userId,
      content: data.content,
      isInternal,
    });
  }

  async deleteComment(commentId: number, user: any) {
    const comment = await this.commentsRepository.findCommentById(commentId);
    if (!comment) {
      return false;
    }

    // Permission check: regular users (roleId = 3) can only delete their own comments
    if (user.roleId === ROLES.USER && comment.userId !== user.userId) {
      throw new ForbiddenError("You can only delete your own comments");
    }

    return await this.commentsRepository.deleteComment(commentId);
  }
}
