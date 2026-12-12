
// src/lib/axios/client.ts

import axios from "axios";

import { ENV } from "@/config/env";
import { API_ENDPOINTS } from "@/api/endpoints";

export const apiClient = axios.create({
  baseURL: ENV.API_URL,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: "csrftoken",
  xsrfHeaderName: "X-CSRFToken",
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

let csrfToken: string | null = null;
let csrfTokenPromise: Promise<string> | null = null;

export function setCsrfToken(token: string) {
  csrfToken = token;
}

export async function ensureCsrfToken(): Promise<string> {
  if (csrfToken) {
    return csrfToken;
  }

  if (!csrfTokenPromise) {
    csrfTokenPromise = apiClient
      .get<{ csrfToken: string }>(API_ENDPOINTS.AUTH.CSRF)
      .then((response) => {
        csrfToken = response.data.csrfToken;
        return csrfToken;
      })
      .finally(() => {
        csrfTokenPromise = null;
      });
  }

  return csrfTokenPromise;
}
