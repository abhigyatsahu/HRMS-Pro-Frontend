import {
  ROLE_PERMISSIONS,
} from "@/config/rolePermission";

import type {
  Permission,
} from "@/constants/permissions.constants";

import type {
  UserRole,
} from "@/constants/roles.constants";


export function hasPermission(
  role: UserRole,
  permission: Permission,
): boolean {
  return ROLE_PERMISSIONS[
    role
  ].includes(permission);
}


export function hasAnyPermission(
  role: UserRole,
  permissions: Permission[],
): boolean {
  return permissions.some(
    (permission) =>
      hasPermission(
        role,
        permission,
      ),
  );
}


export function hasAllPermissions(
  role: UserRole,
  permissions: Permission[],
): boolean {
  return permissions.every(
    (permission) =>
      hasPermission(
        role,
        permission,
      ),
  );
}