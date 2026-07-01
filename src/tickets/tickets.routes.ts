import { Elysia } from "elysia";
import type { TicketsController } from "./tickets.controller";
import {
  CreateTicketSchema,
  UpdateTicketSchema,
  AssignTicketSchema,
  UpdateStatusSchema,
  TicketIdParamSchema,
} from "./tickets.validator";
import { requireAuth } from "../auth/auth.middleware";
import { adminOrManager } from "../shared/middleware/permission.middleware";

export const ticketsRoutes = (ticketsController: TicketsController) =>
  new Elysia({ prefix: "/tickets" })
    .use(requireAuth)
    .get("/", ticketsController.handleGetAllTickets, {
      detail: {
        tags: ["Tickets"],
        summary: "Get all tickets",
        description: "Retrieves all tickets",
        security: [{ bearerAuth: [] }],
      },
    })
    .get("/:id", ticketsController.handleGetTicketById, {
      params: TicketIdParamSchema,
      detail: {
        tags: ["Tickets"],
        summary: "Get ticket by ID",
        description: "Retrieves a specific ticket",
        security: [{ bearerAuth: [] }],
      },
    })
    .get("/:id/history", ticketsController.handleGetTicketHistory, {
      params: TicketIdParamSchema,
      detail: {
        tags: ["Tickets"],
        summary: "Get ticket history",
        description: "Retrieves the audit log history of a specific ticket",
        security: [{ bearerAuth: [] }],
      },
    })
    .post("/", ticketsController.handleCreateTicket, {
      body: CreateTicketSchema,
      detail: {
        tags: ["Tickets"],
        summary: "Create new ticket",
        description: "Creates a new ticket",
        security: [{ bearerAuth: [] }],
      },
    })
    .patch("/:id", ticketsController.handleUpdateTicket, {
      params: TicketIdParamSchema,
      body: UpdateTicketSchema,
      detail: {
        tags: ["Tickets"],
        summary: "Update ticket",
        description: "Updates a ticket",
        security: [{ bearerAuth: [] }],
      },
    })
    .use(adminOrManager)
    .delete("/:id", ticketsController.handleDeleteTicket, {
      params: TicketIdParamSchema,
      detail: {
        tags: ["Tickets"],
        summary: "Delete ticket",
        description: "Deletes a ticket",
        security: [{ bearerAuth: [] }],
      },
    })
    .patch("/:id/assign", ticketsController.handleAssignTicket, {
      params: TicketIdParamSchema,
      body: AssignTicketSchema,
      detail: {
        tags: ["Tickets"],
        summary: "Assign ticket",
        description: "Assigns a ticket to a user",
        security: [{ bearerAuth: [] }],
      },
    })
    .patch("/:id/status", ticketsController.handleUpdateStatus, {
      params: TicketIdParamSchema,
      body: UpdateStatusSchema,
      detail: {
        tags: ["Tickets"],
        summary: "Update ticket status",
        description: "Updates ticket status",
        security: [{ bearerAuth: [] }],
      },
    });
