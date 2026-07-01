import type { TicketsService } from "./tickets.service";
import { ForbiddenError } from "../shared/errors/domain-errors";
import { ROLES } from "../shared/constants/roles";

/**
 * 🎮 Tickets Controller Class
 * 
 * Handles presentation logic for ticket operations.
 * Relies on DomainErrors and global error handler middleware.
 */
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  handleGetAllTickets = async ({ user }: any) => {
    const tickets = await this.ticketsService.getAllTickets(user.userId, user.roleId);
    return {
      success: true,
      data: tickets,
    };
  };

  handleGetTicketById = async ({ params, user }: any) => {
    const ticket = await this.ticketsService.getTicketById(params.id);

    // Ownership Check: Regular users (roleId = 3) can only view their own tickets
    if (user.roleId === ROLES.USER && ticket.createdBy !== user.userId) {
      throw new ForbiddenError("You do not have permission to access this ticket");
    }

    return {
      success: true,
      data: ticket,
    };
  };

  handleGetTicketHistory = async ({ params, user }: any) => {
    const history = await this.ticketsService.getTicketHistory(params.id, user);
    return {
      success: true,
      data: history,
    };
  };

  handleCreateTicket = async ({ body, user }: any) => {
    const newTicket = await this.ticketsService.createTicket(body, user.userId);
    return {
      success: true,
      message: "Ticket created successfully",
      data: newTicket,
    };
  };

  handleUpdateTicket = async ({ params, body, user }: any) => {
    // 1. Fetch ticket to verify ownership before update
    const ticket = await this.ticketsService.getTicketById(params.id);

    // Ownership Check: Regular users (roleId = 3) can only edit their own tickets
    if (user.roleId === ROLES.USER && ticket.createdBy !== user.userId) {
      throw new ForbiddenError("You do not have permission to update this ticket");
    }

    const updated = await this.ticketsService.updateTicket(params.id, body, user.userId);
    return {
      success: true,
      message: "Ticket updated successfully",
      data: updated,
    };
  };

  handleDeleteTicket = async ({ params }: any) => {
    await this.ticketsService.deleteTicket(params.id);
    return {
      success: true,
      message: "Ticket deleted successfully",
    };
  };

  handleAssignTicket = async ({ params, body, user }: any) => {
    const updated = await this.ticketsService.assignTicket(params.id, body.assignedTo, user.userId);
    return {
      success: true,
      message: "Ticket assigned successfully",
      data: updated,
    };
  };

  handleUpdateStatus = async ({ params, body, user }: any) => {
    const updated = await this.ticketsService.updateTicketStatus(params.id, body.status, user.userId);
    return {
      success: true,
      message: "Ticket status updated successfully",
      data: updated,
    };
  };
}
