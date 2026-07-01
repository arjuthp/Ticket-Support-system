export interface ITicketsRepository {
  findAllTickets(userId: number, roleId: number): Promise<any[]>;
  findTicketById(id: number): Promise<any | null>;
  createTicket(data: {
    title: string;
    description: string;
    category?: "bug" | "feature_request" | "billing" | "technical_support" | "other";
    priority: string;
    createdBy: number;
  }): Promise<any>;
  updateTicket(id: number, data: any): Promise<any | null>;
  deleteTicket(id: number): Promise<boolean>;
  assignTicket(id: number, assignedTo: number): Promise<any | null>;
}
