import { t } from "elysia";

export const CreateTicketSchema = t.Object({
  title: t.String({ minLength: 1, maxLength: 255 }),
  description: t.String({ minLength: 1 }),
  category: t.Optional(
    t.Union([
      t.Literal("bug"),
      t.Literal("feature_request"),
      t.Literal("billing"),
      t.Literal("technical_support"),
      t.Literal("other"),
    ])
  ),
  priority: t.Optional(
    t.Union([
      t.Literal("low"),
      t.Literal("medium"),
      t.Literal("high"),
      t.Literal("critical"),
    ])
  ),
});

export const UpdateTicketSchema = t.Object({
  title: t.Optional(t.String({ minLength: 1, maxLength: 255 })),
  description: t.Optional(t.String({ minLength: 1 })),
  category: t.Optional(
    t.Union([
      t.Literal("bug"),
      t.Literal("feature_request"),
      t.Literal("billing"),
      t.Literal("technical_support"),
      t.Literal("other"),
    ])
  ),
  priority: t.Optional(
    t.Union([
      t.Literal("low"),
      t.Literal("medium"),
      t.Literal("high"),
      t.Literal("critical"),
    ])
  ),
  status: t.Optional(
    t.Union([
      t.Literal("open"),
      t.Literal("in_progress"),
      t.Literal("resolved"),
      t.Literal("closed"),
    ])
  ),
});

export const AssignTicketSchema = t.Object({
  assignedTo: t.Number({ minimum: 1 }),
});

export const UpdateStatusSchema = t.Object({
  status: t.Union([
    t.Literal("open"),
    t.Literal("in_progress"),
    t.Literal("resolved"),
    t.Literal("closed"),
  ]),
});

export const TicketIdParamSchema = t.Object({
  id: t.Numeric({ minimum: 1 }),
});
