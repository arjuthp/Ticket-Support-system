export const ROLES = {
  ADMIN: 1,
  MANAGER: 2,
  USER: 3,
} as const;

export type RoleId = typeof ROLES[keyof typeof ROLES];

export const ROLE_NAMES = {
  [ROLES.ADMIN]: "admin",
  [ROLES.MANAGER]: "manager",
  [ROLES.USER]: "user",
} as const;

export type RoleName = typeof ROLE_NAMES[keyof typeof ROLE_NAMES];
