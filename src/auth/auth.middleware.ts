import { Elysia } from "elysia";
import { extractTokenFromHeader } from "./jwt.utils";
import { verifyAccessToken, jwtConfig } from "./jwt.config";

/**
 * 🔒 Authentication Middleware
 * 
 * Intercepts requests, extracts JWT bearer token, and attaches:
 * - user: { userId, email, roleId, roleName }
 * to the request context. Throws errors if authorization fails.
 */
export const requireAuth = new Elysia({ name: "auth" })
  .use(jwtConfig)
  .derive(async ({ headers, accessToken, refreshToken }) => {
    const token = extractTokenFromHeader(headers.authorization);
    
    if (!token) {
      throw new Error("Authorization token required");
    }
    
    const payload = await verifyAccessToken(token, { accessToken, refreshToken });
    
    if (!payload) {
      throw new Error("Invalid or expired token");
    }
    
    return {
      user: {
        userId: payload.userId,
        email: payload.email,
        roleId: payload.roleId,
        roleName: payload.roleName,
      },
    };
  })
  .onError(({ error, set }) => {
    const err = error as any;
    const errorMessage = err.message || "";
    // If auth errors happen, ensure they return 401 Unauthorized
    if (errorMessage.includes("Authorization token required") || errorMessage.includes("Invalid or expired token")) {
      set.status = 401;
      return {
        success: false,
        error: errorMessage,
      };
    }
  });
