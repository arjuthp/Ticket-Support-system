import { db } from "../shared/db/connection";
import { tickets, users } from "../shared/db/schema";
import { eq, and, isNull } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { ITicketsRepository } from "./interfaces/tickets-repository.interface";
import type { UpdateTicketInput } from "./tickets.types";
import { ROLES } from "../shared/constants/roles";

const creator = alias(users, "creator");
const assignee = alias(users, "assignee");

/**
 * 🗄️ Drizzle Tickets Repository
 * 
 * Implements ITicketsRepository using Drizzle.
 */
export class DrizzleTicketsRepository implements ITicketsRepository {
  constructor(private readonly database = db) {}

  async findAllTickets(userId: number, roleId: number) {
    const selectFields = {
      id: tickets.id,
      title: tickets.title,
      description: tickets.description,
      category: tickets.category,
      priority: tickets.priority,
      status: tickets.status,
      createdBy: tickets.createdBy,
      assignedTo: tickets.assignedTo,
      resolvedAt: tickets.resolvedAt,
      createdAt: tickets.createdAt,
      updatedAt: tickets.updatedAt,
      creator: {
        id: creator.id,
        fullName: creator.fullName,
        email: creator.email,
      },
      assignee: {
        id: assignee.id,
        fullName: assignee.fullName,
        email: assignee.email,
      },
    };

    const query = this.database
      .select(selectFields)
      .from(tickets)
      .leftJoin(creator, eq(tickets.createdBy, creator.id))
      .leftJoin(assignee, eq(tickets.assignedTo, assignee.id));

    if (roleId === ROLES.USER) {
      return await query.where(
        and(
          eq(tickets.createdBy, userId),
          isNull(tickets.deletedAt)
        )
      );
    } else {
      return await query.where(isNull(tickets.deletedAt));
    }
  }

  async findTicketById(id: number) {
    const result = await this.database
      .select({
        id: tickets.id,
        title: tickets.title,
        description: tickets.description,
        category: tickets.category,
        priority: tickets.priority,
        status: tickets.status,
        createdBy: tickets.createdBy,
        assignedTo: tickets.assignedTo,
        resolvedAt: tickets.resolvedAt,
        createdAt: tickets.createdAt,
        updatedAt: tickets.updatedAt,
        creator: {
          id: creator.id,
          fullName: creator.fullName,
          email: creator.email,
        },
        assignee: {
          id: assignee.id,
          fullName: assignee.fullName,
          email: assignee.email,
        },
      })
      .from(tickets)
      .leftJoin(creator, eq(tickets.createdBy, creator.id))
      .leftJoin(assignee, eq(tickets.assignedTo, assignee.id))
      .where(
        and(
          eq(tickets.id, id),
          isNull(tickets.deletedAt)
        )
      )
      .limit(1);

    return result[0] || null;
  }

  async createTicket(data: {
    title: string;
    description: string;
    category?: "bug" | "feature_request" | "billing" | "technical_support" | "other";
    priority: string;
    createdBy: number;
  }) {
    const result = await this.database.insert(tickets).values(data as any).returning();
    return result[0];
  }

  async updateTicket(id: number, data: Partial<UpdateTicketInput>) {
    const updateData: any = { ...data, updatedAt: new Date() };
    
    if (data.status === "resolved") {
      updateData.resolvedAt = new Date();
    } else if (data.status) {
      updateData.resolvedAt = null;
    }

    const result = await this.database
      .update(tickets)
      .set(updateData)
      .where(
        and(
          eq(tickets.id, id),
          isNull(tickets.deletedAt)
        )
      )
      .returning();

    return result[0] || null;
  }

  async deleteTicket(id: number) {
    const result = await this.database
      .update(tickets)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(
        and(
          eq(tickets.id, id),
          isNull(tickets.deletedAt)
        )
      )
      .returning();
    return result.length > 0;
  }

  async assignTicket(id: number, assignedTo: number) {
    const result = await this.database
      .update(tickets)
      .set({ assignedTo, updatedAt: new Date() })
      .where(
        and(
          eq(tickets.id, id),
          isNull(tickets.deletedAt)
        )
      )
      .returning();

    return result[0] || null;
  }
}
