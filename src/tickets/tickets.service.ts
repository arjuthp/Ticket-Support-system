import type { ITicketsRepository } from "./interfaces/tickets-repository.interface";
import type { IHistoryRepository } from "./interfaces/history-repository.interface";
import type { CreateTicketInput, UpdateTicketInput } from "./tickets.types";
import { ROLES } from "../shared/constants/roles";
import { NotFoundError, ForbiddenError } from "../shared/errors/domain-errors";

/**
 * 🔧 Tickets Service Layer Class
 * 
 * Handles business rules and logs modification history using dependency injection.
 */
export class TicketsService {
  constructor(
    private readonly ticketsRepository: ITicketsRepository,
    private readonly historyRepository: IHistoryRepository
  ) {}

  async getAllTickets(userId: number, roleId: number) {
    return await this.ticketsRepository.findAllTickets(userId, roleId);
  }

  async getTicketById(id: number) {
    const ticket = await this.ticketsRepository.findTicketById(id);
    if (!ticket) {
      throw new NotFoundError("Ticket not found");
    }
    return ticket;
  }

  async getTicketHistory(ticketId: number, user: any) {
    const ticket = await this.ticketsRepository.findTicketById(ticketId);
    if (!ticket) {
      throw new NotFoundError("Ticket not found");
    }

    // Ownership Check: Regular users (roleId = 3) can only view history for their own tickets
    if (user.roleId === ROLES.USER && ticket.createdBy !== user.userId) {
      throw new ForbiddenError("You do not have permission to access this ticket's history");
    }

    return await this.historyRepository.findHistoryByTicketId(ticketId);
  }

  async createTicket(data: CreateTicketInput, createdBy: number) {
    const ticketData = {
      title: data.title,
      description: data.description,
      category: data.category || "other",
      priority: data.priority || "medium",
      createdBy,
    };

    return await this.ticketsRepository.createTicket(ticketData);
  }

  async updateTicket(id: number, data: UpdateTicketInput, changedBy: number) {
    const oldTicket = await this.ticketsRepository.findTicketById(id);
    if (!oldTicket) {
      throw new NotFoundError("Ticket not found");
    }

    const updated = await this.ticketsRepository.updateTicket(id, data);

    if (oldTicket && updated) {
      const fieldsToTrack: ("status" | "priority" | "assignedTo")[] = ["status", "priority", "assignedTo"];
      
      for (const field of fieldsToTrack) {
        const oldVal = oldTicket[field];
        const newVal = updated[field];
        
        if (oldVal !== newVal) {
          await this.historyRepository.createHistoryEntry({
            ticketId: id,
            changedBy,
            fieldName: field === "assignedTo" ? "assigned_to" : field,
            oldValue: oldVal === null ? null : String(oldVal),
            newValue: newVal === null ? null : String(newVal),
          });
        }
      }
    }

    return updated;
  }

  async deleteTicket(id: number) {
    const deleted = await this.ticketsRepository.deleteTicket(id);
    if (!deleted) {
      throw new NotFoundError("Ticket not found");
    }
    return true;
  }

  async assignTicket(id: number, assignedTo: number, changedBy: number) {
    const oldTicket = await this.ticketsRepository.findTicketById(id);
    if (!oldTicket) {
      throw new NotFoundError("Ticket not found");
    }

    const updated = await this.ticketsRepository.assignTicket(id, assignedTo);

    if (oldTicket && updated && oldTicket.assignedTo !== updated.assignedTo) {
      await this.historyRepository.createHistoryEntry({
        ticketId: id,
        changedBy,
        fieldName: "assigned_to",
        oldValue: oldTicket.assignedTo === null ? null : String(oldTicket.assignedTo),
        newValue: updated.assignedTo === null ? null : String(updated.assignedTo),
      });
    }

    return updated;
  }

  async updateTicketStatus(
    id: number,
    status: "open" | "in_progress" | "resolved" | "closed",
    changedBy: number
  ) {
    const oldTicket = await this.ticketsRepository.findTicketById(id);
    if (!oldTicket) {
      throw new NotFoundError("Ticket not found");
    }

    const updated = await this.ticketsRepository.updateTicket(id, { status });

    if (oldTicket && updated && oldTicket.status !== updated.status) {
      await this.historyRepository.createHistoryEntry({
        ticketId: id,
        changedBy,
        fieldName: "status",
        oldValue: oldTicket.status,
        newValue: updated.status,
      });
    }

    return updated;
  }
}
