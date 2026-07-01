import { Elysia } from "elysia";
import { jwt } from "@elysiajs/jwt";

const ACCESS_TOKEN_SECRET = process.env.JWT_ACCESS_SECRET || "access-secret-change-this-in-production";
const REFRESH_TOKEN_SECRET = process.env.JWT_REFRESH_SECRET || "refresh-secret-change-this-in-production";

const ACCESS_TOKEN_EXPIRY = "15m";
const REFRESH_TOKEN_EXPIRY = "7d";

export const jwtConfig = new Elysia({ name: "jwt" })
  .use(
    jwt({
      name: "accessToken",
      secret: ACCESS_TOKEN_SECRET,
      exp: ACCESS_TOKEN_EXPIRY,
    })
  )
  .use(
    jwt({
      name: "refreshToken",
      secret: REFRESH_TOKEN_SECRET,
      exp: REFRESH_TOKEN_EXPIRY,
    })
  );

export interface TokenPayload {
  userId: number;
  email: string;
  roleId: number;
  roleName: string;
}

export async function generateTokens(
  payload: TokenPayload,
  jwt: any
): Promise<{ accessToken: string; refreshToken: string }> {
  const accessToken = await jwt.accessToken.sign(payload);
  const refreshToken = await jwt.refreshToken.sign(payload);

  return { accessToken, refreshToken };
}

export async function verifyAccessToken(token: string, jwt: any): Promise<TokenPayload | null> {
  try {
    const payload = await jwt.accessToken.verify(token);
    return payload as TokenPayload;
  } catch (error) {
    return null;
  }
}

export async function verifyRefreshToken(token: string, jwt: any): Promise<TokenPayload | null> {
  try {
    const payload = await jwt.refreshToken.verify(token);
    return payload as TokenPayload;
  } catch (error) {
    return null;
  }
}
