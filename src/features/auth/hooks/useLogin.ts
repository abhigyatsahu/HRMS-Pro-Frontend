// src/features/auth/hooks/useLogin.ts

import { useMutation } from "@tanstack/react-query";

import {
  queryClient,
  QUERY_KEYS,
} from "@/lib/react-query";

import {
  getCurrentUser,
  initializeCsrf,
  login,
} from "../api";

import { setSessionFlag } from "../utils/session";

import type { LoginCredentials } from "../types";

export function useLogin() {
  return useMutation({
    mutationFn: async (
      credentials: LoginCredentials,
    ) => {
      await initializeCsrf();

      await login(credentials);

      return getCurrentUser();
    },

    onSuccess: (user) => {
      setSessionFlag();

      queryClient.setQueryData(
        QUERY_KEYS.auth.user,
        user,
      );
    },
  });
}