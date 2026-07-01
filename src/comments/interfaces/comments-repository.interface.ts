export interface ICommentsRepository {
  findCommentsByTicketId(ticketId: number, includeInternal: boolean): Promise<any[]>;
  findCommentById(id: number): Promise<any | null>;
  createComment(data: {
    ticketId: number;
    userId: number;
    content: string;
    isInternal: boolean;
  }): Promise<any>;
  deleteComment(id: number): Promise<boolean>;
}
