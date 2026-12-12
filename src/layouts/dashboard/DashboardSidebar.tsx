// src/layouts/dashboard/DashboardSidebar.tsx

import { Building2, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";

import {
  filterVisibleSidebarItems,
  groupSidebarItems,
} from "@/config/navigation/sidebar";
import { ROLE_PERMISSIONS } from "@/config/rolePermission";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/routes/routeConfig";

const SIDEBAR_STORAGE_KEY = "hrms_sidebar_collapsed";

function getInitialCollapsed(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export default function DashboardSidebar() {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState<boolean>(getInitialCollapsed);

  const userPermissions = user?.role ? ROLE_PERMISSIONS[user.role] ?? [] : [];
  const visibleItems = filterVisibleSidebarItems(userPermissions);
  const groups = groupSidebarItems(visibleItems);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors in restricted environments
      }
      return next;
    });
  };

  return (
    <aside
      className={cn(
        "hidden shrink-0 border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] transition-[width] duration-200 ease-out lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col",
        collapsed ? "w-[68px]" : "w-64"
      )}
    >
      <div
        className={cn(
          "flex h-[60px] shrink-0 items-center border-b border-[var(--sidebar-border)]",
          collapsed ? "justify-center px-2" : "justify-between px-4"
        )}
      >
        {!collapsed && (
          <NavLink
            to={ROUTES.DASHBOARD}
            className="flex items-center gap-2.5 overflow-hidden focus-visible:outline-none"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold tracking-tight text-primary-foreground shadow-xs">
              HP
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-foreground">
                HRMS Pro
              </p>
              <p className="truncate text-[11px] font-medium text-muted-foreground">
                People Platform
              </p>
            </div>
          </NavLink>
        )}

        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {collapsed ? (
            <PanelLeftOpen className="size-4" />
          ) : (
            <PanelLeftClose className="size-4" />
          )}
        </button>
      </div>

      <nav
        className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4"
        aria-label="Sidebar navigation"
      >
        {groups.map((group) => (
          <div key={group.id} className="space-y-1">
            {!collapsed && (
              <p className="px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground/75 uppercase">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    title={collapsed ? item.title : undefined}
                    className={({ isActive }) =>
                      cn(
                        "group relative flex items-center rounded-lg text-[13px] font-medium transition-colors duration-150",
                        collapsed
                          ? "mx-auto size-10 justify-center px-0"
                          : "gap-2.5 px-2.5 py-2",
                        isActive
                          ? "bg-primary/10 text-primary dark:bg-primary/15"
                          : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && !collapsed && (
                          <span
                            aria-hidden="true"
                            className="absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r-full bg-primary"
                          />
                        )}
                        {Icon && (
                          <Icon
                            className={cn(
                              "size-4 shrink-0 transition-colors",
                              isActive
                                ? "text-primary"
                                : "text-muted-foreground/85 group-hover:text-foreground"
                            )}
                          />
                        )}
                        {!collapsed && (
                          <span className="truncate">{item.title}</span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {!collapsed && (
        <div className="shrink-0 border-t border-[var(--sidebar-border)] p-3">
          <div className="flex items-center gap-2.5 rounded-lg bg-muted/50 px-2.5 py-2">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-background text-muted-foreground ring-1 ring-border">
              <Building2 className="size-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-foreground">
                {user?.organization_name ?? "Global Workspace"}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {user?.role ? user.role.replace(/_/g, " ") : "Workspace"}
              </p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
