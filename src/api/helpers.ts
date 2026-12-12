// src/api/helpers.ts

import { apiClient } from "@/lib/axios";
import type { ApiResponse } from "@/types/api.types";
import type { PaginatedData, PaginationMeta } from "@/types/pagination.types";

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  page_size: 10,
  total_items: 0,
  total_pages: 1,
  has_next: false,
  has_previous: false,
};

export function extractPaginated<T>(payload: unknown): PaginatedData<T> {
  if (!payload || typeof payload !== "object") {
    return { items: [], pagination: DEFAULT_PAGINATION };
  }

  const root = payload as Record<string, unknown>;
  const data = (root.data ?? root) as Record<string, unknown>;

  if (Array.isArray(data)) {
    return {
      items: data as T[],
      pagination: {
        ...DEFAULT_PAGINATION,
        total_items: data.length,
        page_size: data.length || 10,
      },
    };
  }

  if (Array.isArray(data.items)) {
    return {
      items: data.items as T[],
      pagination: (data.pagination as PaginationMeta) ?? DEFAULT_PAGINATION,
    };
  }

  if (Array.isArray(data.results)) {
    return {
      items: data.results as T[],
      pagination: {
        ...DEFAULT_PAGINATION,
        total_items: Number(data.count ?? data.results.length),
      },
    };
  }

  return { items: [], pagination: DEFAULT_PAGINATION };
}

export async function getPaginated<T>(
  url: string,
  params?: Record<string, unknown>
): Promise<PaginatedData<T>> {
  const response = await apiClient.get(url, { params });
  return extractPaginated<T>(response.data);
}

export async function getData<T>(
  url: string,
  params?: Record<string, unknown>
): Promise<T> {
  const response = await apiClient.get<ApiResponse<T>>(url, { params });
  return response.data.data;
}

export async function postData<T, B = unknown>(
  url: string,
  body?: B
): Promise<ApiResponse<T>> {
  const response = await apiClient.post<ApiResponse<T>>(url, body ?? {});
  return response.data;
}

export async function patchData<T, B = unknown>(
  url: string,
  body: B
): Promise<ApiResponse<T>> {
  const response = await apiClient.patch<ApiResponse<T>>(url, body);
  return response.data;
}

export async function deleteData(url: string): Promise<ApiResponse<null>> {
  const response = await apiClient.delete<ApiResponse<null>>(url);
  return response.data;
}
