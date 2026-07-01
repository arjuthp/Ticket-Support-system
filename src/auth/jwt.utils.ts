import type { TokenPayload } from "./jwt.config";

export function extractTokenFromHeader(authHeader: string | undefined): string | null {
  if (!authHeader) {
    return null;
  }

  const parts = authHeader.split(" ");
  
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return null;
  }

  return parts[1] || null;
}

export function isTokenExpired(payload: any): boolean {
  if (!payload.exp) {
    return true;
  }

  const currentTime = Math.floor(Date.now() / 1000);
  return payload.exp < currentTime;
}

export function createTokenPayload(user: {
  id: number;
  email: string;
  roleId: number;
  roleName: string;
}): TokenPayload {
  return {
    userId: user.id,
    email: user.email,
    roleId: user.roleId,
    roleName: user.roleName,
  };
}

export function decodeTokenWithoutVerification(token: string): any | null {
  try {
    const parts = token.split(".");
    
    if (parts.length !== 3) {
      return null;
    }

    const payload = Buffer.from(parts[1] || "", "base64").toString("utf-8");
    return JSON.parse(payload);
  } catch (error) {
    return null;
  }
}
