import {
  pgTable, pgEnum, serial, varchar, text,
  timestamp, integer, boolean, primaryKey
} from "drizzle-orm/pg-core";

// ─── Enums ───────────────────────────────────────────────────────────────────

export const priorityEnum = pgEnum("priority", ["low", "medium", "high", "critical"]);
export const statusEnum   = pgEnum("status",   ["open", "in_progress", "resolved", "closed"]);
export const categoryEnum = pgEnum("category", ["bug", "billing", "feature_request", "technical_issue", "other"]);

// ─── Roles ───────────────────────────────────────────────────────────────────

export const roles = pgTable("roles", {
  id:          serial("id").primaryKey(),
  name:        varchar("name", { length: 50 }).notNull().unique(),
  description: varchar("description", { length: 255 }),
  createdAt:   timestamp("created_at").defaultNow().notNull(),
});

// ─── Permissions ─────────────────────────────────────────────────────────────
// Each row = one action on one resource e.g. resource:"ticket" action:"delete"

export const permissions = pgTable("permissions", {
  id:          serial("id").primaryKey(),
  resource:    varchar("resource", { length: 50 }).notNull(),  // ticket, comment, user, role
  action:      varchar("action",   { length: 50 }).notNull(),  // create, view_all, assign …
  description: varchar("description", { length: 255 }),
});

// ─── Role Permissions (junction) ─────────────────────────────────────────────

export const rolePermissions = pgTable("role_permissions", {
  roleId:       integer("role_id").notNull().references(() => roles.id,       { onDelete: "cascade" }),
  permissionId: integer("permission_id").notNull().references(() => permissions.id, { onDelete: "cascade" }),
}, (t) => ({
  pk: primaryKey({ columns: [t.roleId, t.permissionId] }),
}));

// ─── Users ───────────────────────────────────────────────────────────────────

export const users = pgTable("users", {
  id:           serial("id").primaryKey(),
  email:        varchar("email",         { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  fullName:     varchar("full_name",     { length: 255 }).notNull(),
  roleId:       integer("role_id").notNull().references(() => roles.id, { onDelete: "restrict" }),
  isActive:     boolean("is_active").default(true).notNull(),
  createdAt:    timestamp("created_at").defaultNow().notNull(),
  updatedAt:    timestamp("updated_at").defaultNow().notNull(),
  deletedAt:    timestamp("deleted_at"),
});

// ─── Tickets ─────────────────────────────────────────────────────────────────

export const tickets = pgTable("tickets", {
  id:          serial("id").primaryKey(),
  title:       varchar("title",       { length: 255 }).notNull(),
  description: text("description").notNull(),
  priority:    priorityEnum("priority").default("medium").notNull(),
  status:      statusEnum("status").default("open").notNull(),
  category:    categoryEnum("category").default("other").notNull(),
  createdBy:   integer("created_by").notNull().references(() => users.id, { onDelete: "cascade" }),
  assignedTo:  integer("assigned_to").references(() => users.id,          { onDelete: "set null" }),
  resolvedAt:  timestamp("resolved_at"),                   // set when status → resolved/closed
  createdAt:   timestamp("created_at").defaultNow().notNull(),
  updatedAt:   timestamp("updated_at").defaultNow().notNull(),
  deletedAt:   timestamp("deleted_at"),
});

// ─── Comments ────────────────────────────────────────────────────────────────

export const comments = pgTable("comments", {
  id:         serial("id").primaryKey(),
  ticketId:   integer("ticket_id").notNull().references(() => tickets.id, { onDelete: "cascade" }),
  userId:     integer("user_id").notNull().references(() => users.id,     { onDelete: "cascade" }),
  content:    text("content").notNull(),
  isInternal: boolean("is_internal").default(false).notNull(), // true = staff-only note
  createdAt:  timestamp("created_at").defaultNow().notNull(),
  deletedAt:  timestamp("deleted_at"),
});

// ─── Ticket History ───────────────────────────────────────────────────────────
// Append-only. Never update rows here — only insert.

export const ticketHistory = pgTable("ticket_history", {
  id:         serial("id").primaryKey(),
  ticketId:   integer("ticket_id").notNull().references(() => tickets.id,  { onDelete: "cascade" }),
  changedBy:  integer("changed_by").notNull().references(() => users.id,   { onDelete: "cascade" }),
  fieldName:  varchar("field_name", { length: 50 }).notNull(), // "status", "priority", "assigned_to"
  oldValue:   text("old_value"),
  newValue:   text("new_value"),
  changedAt:  timestamp("changed_at").defaultNow().notNull(),
});