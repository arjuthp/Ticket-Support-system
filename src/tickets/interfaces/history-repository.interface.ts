export interface IHistoryRepository {
  findHistoryByTicketId(ticketId: number): Promise<any[]>;
  createHistoryEntry(data: {
    ticketId: number;
    changedBy: number;
    fieldName: string;
    oldValue: string | null;
    newValue: string | null;
  }): Promise<any>;
}
