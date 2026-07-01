import { t } from "elysia";

export const SignupSchema = t.Object({
  email: t.String({ format: "email" }),
  password: t.String({ minLength: 8 }),
  fullName: t.String({ minLength: 1, maxLength: 255 }),
  roleId: t.Optional(t.Numeric()),
});

export const SigninSchema = t.Object({
  email: t.String({ format: "email" }),
  password: t.String({ minLength: 1 }),
});

export const RefreshTokenSchema = t.Object({
  refreshToken: t.String({ minLength: 1 }),
});
