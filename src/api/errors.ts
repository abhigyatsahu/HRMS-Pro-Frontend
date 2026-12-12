import axios from "axios";

type ErrorValue = string | string[] | Record<string, unknown>;

interface ApiErrorResponse {
  detail?: string;
  message?: string;
  non_field_errors?: string[];
  errors?: Record<string, ErrorValue>;
  [key: string]: ErrorValue | boolean | undefined;
}

function extractFirstError(value: ErrorValue | undefined): string | null {
  if (!value) {
    return null;
  }
  if (typeof value === "string") {
    return value;
  }
  if (Array.isArray(value)) {
    const first = value[0];
    return typeof first === "string" ? first : null;
  }
  if (typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      const msg = extractFirstError(nested as ErrorValue);
      if (msg) {
        return key === "non_field_errors" || key === "detail"
          ? msg
          : `${key.replace(/_/g, " ")}: ${msg}`;
      }
    }
  }
  return null;
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const data = error.response?.data;

    if (data?.errors) {
      const nestedMsg = extractFirstError(data.errors);
      if (nestedMsg) {
        return nestedMsg;
      }
    }

    if (typeof data?.message === "string" && data.message) {
      return data.message;
    }

    if (typeof data?.detail === "string" && data.detail) {
      return data.detail;
    }

    if (data?.non_field_errors?.length) {
      return data.non_field_errors[0];
    }

    return "Unable to complete the request.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong.";
}
