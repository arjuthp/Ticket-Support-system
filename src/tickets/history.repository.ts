import { db } from "../shared/db/connection";
import { ticketHistory, users } from "../shared/db/schema";
import { eq, desc } from "drizzle-orm";
import type { IHistoryRepository } from "./interfaces/history-repository.interface";

/**
 * 🗄️ Drizzle Ticket History Repository
 * 
 * Implements IHistoryRepository using Drizzle.
 */
export class DrizzleHistoryRepository implements IHistoryRepository {
  constructor(private readonly database = db) {}

  async findHistoryByTicketId(ticketId: number) {
    return await this.database
      .select({
        id: ticketHistory.id,
        ticketId: ticketHistory.ticketId,
        fieldName: ticketHistory.fieldName,
        oldValue: ticketHistory.oldValue,
        newValue: ticketHistory.newValue,
        changedAt: ticketHistory.changedAt,
        changedBy: {
          id: users.id,
          fullName: users.fullName,
          email: users.email,
        },
      })
      .from(ticketHistory)
      .leftJoin(users, eq(ticketHistory.changedBy, users.id))
      .where(eq(ticketHistory.ticketId, ticketId))
      .orderBy(desc(ticketHistory.changedAt));
  }

  async createHistoryEntry(data: {
    ticketId: number;
    changedBy: number;
    fieldName: string;
    oldValue: string | null;
    newValue: string | null;
  }) {
    const result = await this.database.insert(ticketHistory).values(data).returning();
    return result[0];
  }
}
