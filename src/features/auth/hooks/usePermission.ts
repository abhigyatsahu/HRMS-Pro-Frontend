// src/features/auth/hooks/usePermission.ts

import type {
  Permission,
} from "@/constants/permissions.constants";

import {
  hasPermission,
} from "@/utils/permissions";

import { useAuth } from "./useAuth";


export function usePermission(
  permission: Permission,
) {
  const { user } = useAuth();

  if (!user) {
    return false;
  }

  return hasPermission(
    user.role,
    permission,
  );
}