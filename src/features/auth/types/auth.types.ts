// src/features/auth/types/auth.types.ts
import type { UserRole } from "@/constants/roles.constants";

export interface AuthUser {
  uuid: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: UserRole;
  organization_uuid: string | null;
  organization_name: string | null;
  is_email_verified: boolean;
  is_staff: boolean;
  is_superuser: boolean;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
}

export interface CurrentUserResponse {
  success: boolean;
  message: string;
  data: AuthUser;
}

export interface CsrfResponse {
  success: boolean;
  csrfToken: string;
}
