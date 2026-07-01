import { t } from "elysia";

export const CreateUserSchema = t.Object({
  email: t.String({ format: "email" }),
  password: t.String({ minLength: 8 }),
  fullName: t.String({ minLength: 1, maxLength: 255 }),
  roleId: t.Optional(t.Numeric()),
});

export const UpdateUserSchema = t.Object({
  email: t.Optional(t.String({ format: "email" })),
  password: t.Optional(t.String({ minLength: 8 })),
  fullName: t.Optional(t.String({ minLength: 1, maxLength: 255 })),
  roleId: t.Optional(t.Numeric()),
  isActive: t.Optional(t.Boolean()),
});

export const UserIdParamSchema = t.Object({
  id: t.Numeric({ minimum: 1 }),
});
