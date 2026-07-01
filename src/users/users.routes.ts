import { Elysia } from "elysia";
import type { UsersController } from "./users.controller";
import {
  CreateUserSchema,
  UpdateUserSchema,
  UserIdParamSchema,
} from "./users.validator";
import { requireAuth } from "../auth/auth.middleware";

export const usersRoutes = (usersController: UsersController) =>
  new Elysia({ prefix: "/users" })
    .use(requireAuth)
    .get("/", usersController.handleGetAllUsers, {
      detail: {
        tags: ["Users"],
        summary: "Get all users",
        description: "Retrieves a list of all users",
      },
    })
    .get("/me", usersController.handleGetCurrentUser, {
      detail: {
        tags: ["Users"],
        summary: "Get current user",
        description: "Retrieves the authenticated user's profile",
        security: [{ bearerAuth: [] }],
      },
    })
    .get("/:id", usersController.handleGetUserById, {
      params: UserIdParamSchema,
      detail: {
        tags: ["Users"],
        summary: "Get user by ID",
        description: "Retrieves details of a specific user",
      },
    })
    .post("/", usersController.handleCreateUser, {
      body: CreateUserSchema,
      detail: {
        tags: ["Users"],
        summary: "Create new user",
        description: "Creates a new user account",
        security: [{ bearerAuth: [] }],
      },
    })
    .patch("/:id", usersController.handleUpdateUser, {
      params: UserIdParamSchema,
      body: UpdateUserSchema,
      detail: {
        tags: ["Users"],
        summary: "Update user",
        description: "Updates an existing user",
        security: [{ bearerAuth: [] }],
      },
    })
    .delete("/:id", usersController.handleDeleteUser, {
      params: UserIdParamSchema,
      detail: {
        tags: ["Users"],
        summary: "Delete user",
        description: "Deletes a user",
        security: [{ bearerAuth: [] }],
      },
    });
