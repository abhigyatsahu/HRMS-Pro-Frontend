import {
  Navigate,
  Outlet,
} from "react-router-dom";

import { ROUTES } from "@/routes/routeConfig";

import type {
  Permission,
} from "@/constants/permissions.constants";

import { usePermission } from "@/features/auth";


interface PermissionRouteProps {
  permission: Permission;
}


export function PermissionRoute({
  permission,
}: PermissionRouteProps) {
  const allowed =
    usePermission(permission);

  if (!allowed) {
    return (
      <Navigate
        to={ROUTES.UNAUTHORIZED}
        replace
      />
    );
  }

  return <Outlet />;
}