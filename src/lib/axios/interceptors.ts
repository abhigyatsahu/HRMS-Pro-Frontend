
import type {
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";

import { API_ENDPOINTS } from "@/api/endpoints";
import { clearSessionFlag } from "@/features/auth/utils/session";
import { queryClient, QUERY_KEYS } from "@/lib/react-query";
import { ROUTES } from "@/routes/routeConfig";

import {
  apiClient,
  ensureCsrfToken,
} from "./client";

interface RetryRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let refreshPromise: Promise<unknown> | null = null;

const SAFE_METHODS = ["get", "head", "options"];

apiClient.interceptors.request.use(async (config) => {
  const method = (config.method ?? "get").toLowerCase();

  if (!SAFE_METHODS.includes(method)) {
    const csrfToken = await ensureCsrfToken();

    config.headers.set("X-CSRFToken", csrfToken);
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest =
      error.config as RetryRequestConfig | undefined;

    if (error.response?.status !== 401 || !originalRequest) {
      return Promise.reject(error);
    }

    const url = originalRequest.url ?? "";

    const isAuthRequest =
      url.includes(API_ENDPOINTS.AUTH.LOGIN) ||
      url.includes(API_ENDPOINTS.AUTH.LOGOUT) ||
      url.includes(API_ENDPOINTS.AUTH.REFRESH) ||
      url.includes(API_ENDPOINTS.AUTH.ME) ||
      url.includes(API_ENDPOINTS.AUTH.CSRF);

    if (originalRequest._retry || isAuthRequest) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = apiClient.post(
          API_ENDPOINTS.AUTH.REFRESH
        );
      }

      await refreshPromise;

      return apiClient(originalRequest);
    } catch (refreshError) {
      clearSessionFlag();

      queryClient.setQueryData(
        QUERY_KEYS.auth.user,
        null
      );

      if (
        typeof window !== "undefined" &&
        window.location.pathname !== ROUTES.LOGIN
      ) {
        window.location.replace(ROUTES.LOGIN);
      }

      return Promise.reject(refreshError);
    } finally {
      refreshPromise = null;
    }
  }
);
