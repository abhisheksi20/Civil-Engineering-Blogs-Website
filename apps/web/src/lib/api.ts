import { CSRF_HEADER_NAME, getCsrfToken } from "@/lib/csrf-client";

/** Direct API origin for server-side fetches (no auth cookie). */
export const API_URL =
  process.env.API_URL ??
  process.env.INTERNAL_API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:4000";

/** Browser calls same-origin `/api/*` (Next BFF → Fastify). */
function apiBaseUrl(): string {
  if (typeof window === "undefined") return API_URL;
  return "";
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const method = (init.method ?? "GET").toUpperCase();
  if (typeof window !== "undefined" && MUTATING.has(method)) {
    const csrf = getCsrfToken();
    if (csrf && !headers.has(CSRF_HEADER_NAME)) {
      headers.set(CSRF_HEADER_NAME, csrf);
    }
  }

  const response = await fetch(`${apiBaseUrl()}${path}`, {
    ...init,
    method,
    headers,
    credentials: typeof window === "undefined" ? init.credentials : "include",
    cache: init.cache ?? "no-store",
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const code = data?.error?.code as string | undefined;
    if (
      typeof window !== "undefined" &&
      response.status === 401 &&
      code === "UNAUTHORIZED"
    ) {
      void import("@/stores/auth-store").then(({ useAuthStore }) => {
        useAuthStore.getState().setUser(null);
      });
    }
    throw new ApiError(
      response.status,
      data?.error?.message ?? "Request failed",
      code,
    );
  }

  return data as T;
}
