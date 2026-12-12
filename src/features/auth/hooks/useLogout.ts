// src/features/auth/hooks/useLogout.ts

import { useMutation } from "@tanstack/react-query";

import { queryClient, QUERY_KEYS } from "@/lib/react-query";

import { logout } from "../api";
import { clearSessionFlag } from "../utils/session";

export function useLogout() {
  return useMutation({
    mutationFn: logout,

    onSettled: async () => {
      clearSessionFlag();

      await queryClient.cancelQueries({
        queryKey: QUERY_KEYS.auth.user,
      });

      queryClient.setQueryData(QUERY_KEYS.auth.user, null);

      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "auth",
      });
    },
  });
}
