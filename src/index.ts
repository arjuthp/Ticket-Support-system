import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { swagger } from "@elysiajs/swagger";
import { jwtConfig } from "./auth/jwt.config";

// Route Factories
import { authRoutes } from "./auth/auth.routes";
import { usersRoutes } from "./users/users.routes";
import { ticketsRoutes } from "./tickets/tickets.routes";
import { commentsRoutes } from "./comments/comments.routes";

// Repositories
import { DrizzleUserRepository } from "./users/users.repository";
import { DrizzleTicketsRepository } from "./tickets/tickets.repository";
import { DrizzleHistoryRepository } from "./tickets/history.repository";
import { DrizzleCommentsRepository } from "./comments/comments.repository";

// Services
import { UsersService } from "./users/users.service";
import { TicketsService } from "./tickets/tickets.service";
import { CommentsService } from "./comments/comments.service";
import { AuthService } from "./auth/auth.service";

// Controllers
import { UsersController } from "./users/users.controller";
import { TicketsController } from "./tickets/tickets.controller";
import { CommentsController } from "./comments/comments.controller";
import { AuthController } from "./auth/auth.controller";

// Global Middleware
import { errorHandler } from "./shared/middleware/error.middleware";

/**
 *  Main Elysia Application (SOLID Decoupled Wiring Container)
 * 
 * Entry point for the API server. Instantiates and injects all modules.
 */

// 1. Instantiation (Composition Root / Dependency Wiring)
const userRepository = new DrizzleUserRepository();
const ticketsRepository = new DrizzleTicketsRepository();
const historyRepository = new DrizzleHistoryRepository();
const commentsRepository = new DrizzleCommentsRepository();

const usersService = new UsersService(userRepository);
const ticketsService = new TicketsService(ticketsRepository, historyRepository);
const commentsService = new CommentsService(commentsRepository, ticketsService);
const authService = new AuthService(usersService);

const usersController = new UsersController(usersService);
const ticketsController = new TicketsController(ticketsService);
const commentsController = new CommentsController(commentsService);
const authController = new AuthController(authService);

// 2. Server Configuration
const app = new Elysia()
  // Global Error Handling Middleware (SRP)
  .use(errorHandler)

  // CORS Configuration
  .use(
    cors({
      origin: true,
      credentials: true,
      methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    })
  )

  // Swagger API Documentation
  .use(
    swagger({
      documentation: {
        info: {
          title: "Ticket Management API (SOLID Refactored)",
          version: "1.0.0",
          description: "Role-based authentication and ticket management system with SOLID architecture",
        },
        tags: [
          { name: "Auth", description: "Authentication endpoints" },
          { name: "Users", description: "User management" },
          { name: "Tickets", description: "Ticket management" },
          { name: "Comments", description: "Comment management" },
        ],
        components: {
          securitySchemes: {
            bearerAuth: {
              type: "http",
              scheme: "bearer",
              bearerFormat: "JWT",
              description: "Enter your access token",
            },
          },
        },
      },
    })
  )

  // JWT Configuration (Access & Refresh Tokens)
  .use(jwtConfig)

  // Health Check Endpoint
  .get("/", () => ({
    success: true,
    message: "🎫 Ticket Management API is running",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    endpoints: {
      docs: "/swagger",
      health: "/",
    },
  }))

  // Mount route modules by injecting their respective controllers (DIP)
  .use(authRoutes(authController))
  .use(usersRoutes(usersController))
  .use(ticketsRoutes(ticketsController))
  .use(commentsRoutes(commentsController))

  // Start Server
  .listen(process.env.PORT || 3000);

console.log(`
Elysia Server Started (SOLID Architecture)
---------------------
URL:  http://localhost:${app.server?.port || 3000}
Docs: http://localhost:${app.server?.port || 3000}/swagger
`);

export default app;
