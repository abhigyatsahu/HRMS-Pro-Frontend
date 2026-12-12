// src/layouts/dashboard/DashboardHeader.tsx

import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Settings,
  User as UserIcon,
} from "lucide-react";
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import { API_ENDPOINTS, getData } from "@/api";
import Breadcrumbs from "@/components/common/Breadcrumbs";
import ThemeToggle from "@/components/common/ThemeToggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  filterVisibleSidebarItems,
  groupSidebarItems,
} from "@/config/navigation/sidebar";
import { ROLE_PERMISSIONS } from "@/config/rolePermission";
import { PERMISSIONS } from "@/constants/permissions.constants";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { QUERY_KEYS } from "@/lib/react-query";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/routes/routeConfig";

interface UnreadCountData {
  unread_count: number;
}

function getUserInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "U").trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function DashboardHeader() {
  const { user, isAuthenticated } = useAuth();
  const logoutMutation = useLogout();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: unreadData } = useQuery({
    queryKey: QUERY_KEYS.notifications.unreadCount,
    queryFn: () =>
      getData<UnreadCountData>(API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT),
    enabled: isAuthenticated,
    refetchInterval: 60000,
    staleTime: 30000,
  });

  const userPermissions = user?.role ? ROLE_PERMISSIONS[user.role] ?? [] : [];
  const visibleItems = filterVisibleSidebarItems(userPermissions);
  const groups = groupSidebarItems(visibleItems);
  const canManageSettings = userPermissions.includes(PERMISSIONS.SETTINGS_MANAGE);

  const unreadCount = unreadData?.unread_count ?? 0;
  const initials = getUserInitials(user?.full_name, user?.email);

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } finally {
      navigate(ROUTES.LOGIN, { replace: true });
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-[60px] shrink-0 items-center justify-between gap-4 border-b bg-card/85 px-4 backdrop-blur-md supports-[backdrop-filter]:bg-card/75 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="size-8 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="size-5" />
              </Button>
            }
          />
          <SheetContent side="left" className="w-72 p-0">
            <SheetHeader className="border-b px-5 py-4">
              <SheetTitle className="flex items-center gap-2.5 text-left">
                <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
                  HP
                </span>
                <span className="text-sm font-semibold tracking-tight">
                  HRMS Pro
                </span>
              </SheetTitle>
            </SheetHeader>
            <nav
              className="max-h-[calc(100vh-4.5rem)] space-y-5 overflow-y-auto p-3"
              aria-label="Mobile navigation"
            >
              {groups.map((group) => (
                <div key={group.id} className="space-y-1">
                  <p className="px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground/75 uppercase">
                    {group.label}
                  </p>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          onClick={() => setMobileOpen(false)}
                          className={({ isActive }) =>
                            cn(
                              "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                              isActive
                                ? "bg-primary/10 text-primary dark:bg-primary/15"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )
                          }
                        >
                          {Icon && <Icon className="size-4 shrink-0" />}
                          <span>{item.title}</span>
                        </NavLink>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </SheetContent>
        </Sheet>

        <Breadcrumbs />
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {user?.organization_name && (
          <Badge
            variant="secondary"
            className="hidden max-w-[180px] truncate border border-border/70 bg-muted/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground xl:inline-flex"
          >
            {user.organization_name}
          </Badge>
        )}

        <ThemeToggle />

        <NavLink
          to={ROUTES.NOTIFICATIONS}
          aria-label="Notifications"
          title="Notifications"
          className="relative inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground"
        >
          <Bell className="size-4" />
          {unreadCount > 0 && (
            <span className="tabular-nums absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground shadow-xs">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </NavLink>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-lg border border-transparent py-1 pr-2 pl-1 text-left transition-colors hover:border-border hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-ring"
                aria-label="Open account menu"
              >
                <Avatar size="sm" className="ring-1 ring-border">
                  <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden text-left md:block">
                  <p className="max-w-[140px] truncate text-xs leading-tight font-medium text-foreground">
                    {user?.full_name || user?.email || "Account"}
                  </p>
                  <p className="truncate text-[11px] leading-tight text-muted-foreground">
                    {user?.role ? user.role.replace(/_/g, " ") : "User"}
                  </p>
                </div>
                <ChevronDown className="hidden size-3.5 text-muted-foreground md:block" />
              </button>
            }
          />
          <DropdownMenuContent align="end" sideOffset={8} className="w-60 p-1.5">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="px-2 py-1.5 font-normal">
                <div className="space-y-0.5">
                  <p className="truncate text-sm font-medium text-foreground">
                    {user?.full_name || "Authenticated User"}
                  </p>
                  {user?.email && (
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  )}
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={() => navigate(ROUTES.PROFILE)}
                className="cursor-pointer rounded-md px-2 py-1.5"
              >
                <UserIcon className="size-4 text-muted-foreground" />
                <span>My Profile</span>
              </DropdownMenuItem>
              {canManageSettings && (
                <DropdownMenuItem
                  onClick={() => navigate(ROUTES.SETTINGS)}
                  className="cursor-pointer rounded-md px-2 py-1.5"
                >
                  <Settings className="size-4 text-muted-foreground" />
                  <span>Workspace Settings</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              className="cursor-pointer rounded-md px-2 py-1.5"
            >
              <LogOut className="size-4" />
              <span>
                {logoutMutation.isPending ? "Signing out..." : "Sign out"}
              </span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
