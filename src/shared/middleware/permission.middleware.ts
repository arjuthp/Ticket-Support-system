import { Elysia } from "elysia";
import { db } from "../db/connection";
import { rolePermissions, permissions } from "../db/schema";
import { eq, and } from "drizzle-orm";
import { ROLES, ROLE_NAMES } from "../constants/roles";

/**
 * 🛡️ RBAC & Permissions Authorization Middleware
 * 
 * Guards routes by checking if:
 * 1. The user's role matches allowed roles (requireRole)
 * 2. The user's role has granular permission mapped in the DB (requirePermission)
 */

// 1. Role-Based Access Control (RBAC) middleware creator
export const requireRole = (allowedRoles: string[]) => {
  return new Elysia()
    .derive(({ user }: any) => {
      // Check if requireAuth has run and populated user context
      if (!user) {
        throw new Error("Unauthorized");
      }
      
      // Check if user's role name is in the allowed list
      if (!allowedRoles.includes(user.roleName)) {
        throw new Error("Forbidden: Insufficient role credentials");
      }
      
      return { user };
    })
    .onError(({ error, set }) => {
      if (error instanceof Error) {
        if (error.message.includes("Forbidden")) {
          set.status = 403;
          return {
            success: false,
            error: error.message,
          };
        }
        if (error.message.includes("Unauthorized")) {
          set.status = 401;
          return {
            success: false,
            error: "Authentication token required",
          };
        }
      }
    });
};

// Convenience shortcuts for common route protection patterns using centralized constants
export const adminOnly = requireRole([ROLE_NAMES[ROLES.ADMIN]]);
export const adminOrManager = requireRole([ROLE_NAMES[ROLES.ADMIN], ROLE_NAMES[ROLES.MANAGER]]);

// 2. Fine-grained Permissions-Based Access Control middleware creator
export const requirePermission = (resource: string, action: string) => {
  return new Elysia()
    .derive(async ({ user }: any) => {
      if (!user) {
        throw new Error("Unauthorized");
      }

      // Admins bypass all granular checks (have full override access)
      if (user.roleName === ROLE_NAMES[ROLES.ADMIN]) {
        return { user };
      }

      // Query database: Check if user's roleId is linked to required permission
      const hasPermission = await db
        .select({ id: permissions.id })
        .from(rolePermissions)
        .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
        .where(
          and(
            eq(rolePermissions.roleId, user.roleId),
            eq(permissions.resource, resource),
            eq(permissions.action, action)
          )
        )
        .limit(1);

      if (hasPermission.length === 0) {
        throw new Error(`Forbidden: Insufficient permissions for ${resource}:${action}`);
      }

      return { user };
    })
    .onError(({ error, set }) => {
      if (error instanceof Error) {
        if (error.message.includes("Forbidden")) {
          set.status = 403;
          return {
            success: false,
            error: error.message,
          };
        }
        if (error.message.includes("Unauthorized")) {
          set.status = 401;
          return {
            success: false,
            error: "Authentication token required",
          };
        }
      }
    });
};
