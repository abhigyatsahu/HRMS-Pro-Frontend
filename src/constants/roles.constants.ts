// src/constants/roles.constants.ts

export const USER_ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  HR_MANAGER: "HR_MANAGER",
  MANAGER: "MANAGER",
  EMPLOYEE: "EMPLOYEE",
} as const;

export type UserRole =
  (typeof USER_ROLES)[keyof typeof USER_ROLES];