import { db } from "../shared/db/connection";
import { users, roles } from "../shared/db/schema";
import { eq, isNull, and } from "drizzle-orm";
import type { IUserRepository } from "./interfaces/users-repository.interface";

/**
 * 🗄️ Drizzle Users Repository (Data Access Layer Class)
 * 
 * Implements IUserRepository contract for Drizzle engine.
 */
export class DrizzleUserRepository implements IUserRepository {
  constructor(private readonly database = db) {}

  async findAllUsers() {
    return await this.database
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        roleId: users.roleId,
        roleName: roles.name,
        isActive: users.isActive,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .leftJoin(roles, eq(users.roleId, roles.id))
      .where(isNull(users.deletedAt))
      .orderBy(users.id);
  }

  async findUserById(id: number) {
    const result = await this.database
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        roleId: users.roleId,
        roleName: roles.name,
        isActive: users.isActive,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .leftJoin(roles, eq(users.roleId, roles.id))
      .where(and(eq(users.id, id), isNull(users.deletedAt)))
      .limit(1);
    
    return result[0] || null;
  }

  async findUserByEmail(email: string) {
    const result = await this.database
      .select({
        id: users.id,
        email: users.email,
        passwordHash: users.passwordHash,
        fullName: users.fullName,
        roleId: users.roleId,
        roleName: roles.name,
        isActive: users.isActive,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .leftJoin(roles, eq(users.roleId, roles.id))
      .where(and(eq(users.email, email), isNull(users.deletedAt)))
      .limit(1);
    
    return result[0] || null;
  }

  async createUser(data: {
    email: string;
    passwordHash: string;
    fullName: string;
    roleId: number;
  }) {
    const result = await this.database.insert(users).values(data).returning();
    if (!result[0]) {
      throw new Error("Failed to create user");
    }
    return await this.findUserById(result[0].id);
  }

  async updateUser(
    id: number,
    data: Partial<{
      email: string;
      passwordHash: string;
      fullName: string;
      roleId: number;
      isActive: boolean;
    }>
  ) {
    const result = await this.database
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(users.id, id), isNull(users.deletedAt)))
      .returning();
    
    if (result.length === 0) return null;
    return await this.findUserById(id);
  }

  async deleteUser(id: number) {
    const result = await this.database
      .update(users)
      .set({ deletedAt: new Date(), isActive: false })
      .where(and(eq(users.id, id), isNull(users.deletedAt)))
      .returning();
    return result.length > 0;
  }
}
