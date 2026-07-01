import { Elysia } from "elysia";
import type { AuthController } from "./auth.controller";
import {
  SignupSchema,
  SigninSchema,
  RefreshTokenSchema,
} from "./auth.validator";
import { jwtConfig } from "./jwt.config";

export const authRoutes = (authController: AuthController) =>
  new Elysia({ prefix: "/auth" })
    .use(jwtConfig)
    .post("/signup", authController.handleSignup, {
      body: SignupSchema,
      detail: {
        tags: ["Auth"],
        summary: "User signup",
        description: "Register a new user account and receive JWT tokens",
      },
    })
    .post("/signin", authController.handleSignin, {
      body: SigninSchema,
      detail: {
        tags: ["Auth"],
        summary: "User signin",
        description: "Authenticate user and receive JWT tokens (access + refresh)",
      },
    })
    .post("/refresh", authController.handleRefreshToken, {
      body: RefreshTokenSchema,
      detail: {
        tags: ["Auth"],
        summary: "Refresh access token",
        description: "Get a new access token using a valid refresh token",
      },
    });
