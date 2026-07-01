import { t } from "elysia";

export const CreateCommentSchema = t.Object({
  content: t.String({ minLength: 1 }),
  isInternal: t.Optional(t.Boolean()),
});

export const CommentIdParamSchema = t.Object({
  id: t.Numeric({ minimum: 1 }),
});

export const TicketIdParamSchema = t.Object({
  ticketId: t.Numeric({ minimum: 1 }),
});
