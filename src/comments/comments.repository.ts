import { db } from "../shared/db/connection";
import { comments, users, roles } from "../shared/db/schema";
import { eq, and, isNull } from "drizzle-orm";
import type { ICommentsRepository } from "./interfaces/comments-repository.interface";

/**
 * 🗄️ Comments Repository
 * 
 * Manages database access logic for ticket comments.
 */
export class DrizzleCommentsRepository implements ICommentsRepository {
  constructor(private readonly database = db) {}

  async findCommentsByTicketId(ticketId: number, includeInternal: boolean) {
    const query = this.database
      .select({
        id: comments.id,
        ticketId: comments.ticketId,
        authorId: comments.userId,
        content: comments.content,
        isInternal: comments.isInternal,
        createdAt: comments.createdAt,
        author: {
          id: users.id,
          fullName: users.fullName,
          email: users.email,
          roleName: roles.name,
        },
      })
      .from(comments)
      .leftJoin(users, eq(comments.userId, users.id))
      .leftJoin(roles, eq(users.roleId, roles.id))
      .orderBy(comments.createdAt);

    if (includeInternal) {
      return await query.where(
        and(
          eq(comments.ticketId, ticketId),
          isNull(comments.deletedAt)
        )
      );
    } else {
      return await query.where(
        and(
          eq(comments.ticketId, ticketId),
          eq(comments.isInternal, false),
          isNull(comments.deletedAt)
        )
      );
    }
  }

  async findCommentById(id: number) {
    const result = await this.database
      .select()
      .from(comments)
      .where(
        and(
          eq(comments.id, id),
          isNull(comments.deletedAt)
        )
      )
      .limit(1);
    return result[0] || null;
  }

  async createComment(data: {
    ticketId: number;
    userId: number;
    content: string;
    isInternal: boolean;
  }) {
    const result = await this.database.insert(comments).values(data).returning();
    return result[0];
  }

  async deleteComment(id: number) {
    const result = await this.database
      .update(comments)
      .set({ deletedAt: new Date() })
      .where(
        and(
          eq(comments.id, id),
          isNull(comments.deletedAt)
        )
      )
      .returning();
    return result.length > 0;
  }
}
