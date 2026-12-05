export const USER_ROLE_ADMIN = "admin";
export const USER_ROLE_MEMBER = "member";

export const USER_ROLES = [USER_ROLE_ADMIN, USER_ROLE_MEMBER] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const isUserRole = (value: string): value is UserRole =>
  (USER_ROLES as readonly string[]).includes(value);