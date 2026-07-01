# 📋 Task Implementation Checklist for RBAC Support Ticket System

This file serves as a checklist for transitioning the current codebase to the new system architecture defined in `rbac_ticket_system_erd.html`.

---

## 🟢 Phase 1: Database Foundation

- [x] **Define Database Schema** (`src/shared/db/schema.ts`)
  - [x] Add `categoryEnum` enum (`bug`, `billing`, `feature_request`, `technical_issue`, `other`).
  - [x] Add `roles` table definition.
  - [x] Add `permissions` table definition.
  - [x] Add `role_permissions` junction table definition.
  - [x] Update `users` table to include `roleId` column.
  - [x] Update `tickets` table to include `category` and `resolvedAt` columns.
  - [x] Add `comments` table definition.
  - [x] Add `ticket_history` table definition.
  - [x] Export all new tables and enums.
  - [x] Add `deletedAt` soft delete columns to `users`, `tickets`, and `comments` tables.

- [x] **Generate and Apply Migrations** (Terminal)
  - [x] Run `bun run drizzle-kit generate` to generate SQL migrations.
  - [x] Run `bun run migrate` to apply migrations to the PostgreSQL database.

- [x] **Update Database Seeding** (`src/shared/db/seed.ts`)
  - [x] Seed default roles (`admin`, `manager`, `user`).
  - [x] Seed default permissions (e.g., `tickets:create`, `tickets:assign`, `users:manage`).
  - [x] Seed default role-permission associations in `role_permissions`.
  - [x] Update test users creation to assign correct `roleId`s.
  - [x] Run `bun run seed` to test the seed process.

---

## 🟡 Phase 2: Authentication & Token Claims

- [x] **Update JWT Configurations** (`src/auth/jwt.config.ts` and `src/auth/auth.service.ts`)
  - [x] Modify token signing payload to include `roleId`.
  - [x] Verify that `verifyAccessToken` properly extracts `roleId` in context.

- [x] **Update User Service & Repository**
  - [x] Update `src/users/users.repository.ts` to query the user's `roleId` (and join role name if necessary) and filter out soft-deleted users.
  - [x] Update `src/users/users.service.ts` to include roles in user responses.

- [x] **Update Validation Schemas**
  - [x] Update `src/auth/auth.validator.ts` and `src/users/users.validator.ts` to allow specifying role parameters where necessary.

---

## 🔴 Phase 3: Authorization Middleware & Modules

- [x] **Create RBAC Middleware** (`src/shared/middleware/permission.middleware.ts`)
  - [x] Write helper functions to check roles/permissions (e.g., `requireRole`, `requirePermission`).
  - [x] Export convenience middleware like `adminOnly`, `adminOrManager`.

- [x] **Refactor Tickets Module** (`src/tickets/`)
  - [x] Add `category` and `resolvedAt` support to `src/tickets/tickets.validator.ts` and type definitions.
  - [x] Update `src/tickets/tickets.repository.ts` to filter tickets by role (regular users view own only) and filter out soft-deleted tickets (where `deletedAt IS NULL`).
  - [x] Update `src/tickets/tickets.routes.ts` to guard routes with permission middleware.
  - [x] Update `src/tickets/tickets.controller.ts` to handle ownership/resource-level authorization checks.
  - [x] Update delete action to set `deletedAt` (soft delete) instead of physical database deletion.

- [x] **Create Comments Module** (`src/comments/`)
  - [x] Define routes, controller, repository, validation, and types for comments.
  - [x] Filter out soft-deleted comments from active queries (where `deletedAt IS NULL`).
  - [x] Enforce permission checks (e.g., regular users can comment on accessible tickets, `is_internal` comments restricted to staff).
  - [x] Update delete action to set `deletedAt` (soft delete) instead of physical database deletion.

- [x] **Create Ticket History Module**
  - [x] Write a helper service or hook that intercepts ticket updates and logs changes to the `ticket_history` table.
  - [x] Expose history endpoint and trace status, priority, and assignedTo modifications.
