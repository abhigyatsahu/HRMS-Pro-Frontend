// src/features/auth/components/PermissionGuard.tsx

import type {
  ReactNode,
} from "react";

import type {
  Permission,
} from "@/constants/permissions.constants";

import {
  usePermission,
} from "../hooks";


interface PermissionGuardProps {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}


export function PermissionGuard({
  permission,
  children,
  fallback = null,
}: PermissionGuardProps) {
  const allowed =
    usePermission(permission);

  if (!allowed) {
    return fallback;
  }

  return children;
}