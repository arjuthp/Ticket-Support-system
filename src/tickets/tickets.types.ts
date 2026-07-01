/**
 * 🎫 Ticket Types & Interfaces
 * 
 * TypeScript type definitions for ticket-related data structures.
 */

/**
 * ═══════════════════════════════════════════════════════════════
 * TYPE 1: Ticket (Database Model)
 * ═══════════════════════════════════════════════════════════════
 */
export interface Ticket {
  id: number;
  title: string;
  description: string;
  category: "bug" | "feature_request" | "billing" | "technical_support" | "other";
  priority: "low" | "medium" | "high" | "critical";
  status: "open" | "in_progress" | "resolved" | "closed";
  createdBy: number;
  assignedTo: number | null;
  resolvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * ═══════════════════════════════════════════════════════════════
 * TYPE 2: CreateTicketInput
 * ═══════════════════════════════════════════════════════════════
 */
export interface CreateTicketInput {
  title: string;
  description: string;
  category?: "bug" | "feature_request" | "billing" | "technical_support" | "other";
  priority?: "low" | "medium" | "high" | "critical";
}

/**
 * ═══════════════════════════════════════════════════════════════
 * TYPE 3: UpdateTicketInput
 * ═══════════════════════════════════════════════════════════════
 */
export interface UpdateTicketInput {
  title?: string;
  description?: string;
  category?: "bug" | "feature_request" | "billing" | "technical_support" | "other";
  priority?: "low" | "medium" | "high" | "critical";
  status?: "open" | "in_progress" | "resolved" | "closed";
  assignedTo?: number | null;
  resolvedAt?: Date | null;
}

/**
 * ═══════════════════════════════════════════════════════════════
 * TYPE 4: TicketWithUsers
 * ═══════════════════════════════════════════════════════════════
 * 
 * PURPOSE:
 * - Ticket with creator and assignee information
 */
export interface TicketWithUsers extends Ticket {
  creator: {
    id: number;
    fullName: string;
    email: string;
  };
  assignee?: {
    id: number;
    fullName: string;
    email: string;
  } | null;
}
