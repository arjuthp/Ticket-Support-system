/**
 * 💬 Comment Types & Interfaces
 */

export interface Comment {
  id: number;
  ticketId: number;
  authorId: number;
  content: string;
  isInternal: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

export interface CreateCommentInput {
  content: string;
  isInternal?: boolean;
}

export interface CommentWithAuthor extends Comment {
  author: {
    id: number;
    fullName: string;
    email: string;
    roleName?: string;
  };
}
