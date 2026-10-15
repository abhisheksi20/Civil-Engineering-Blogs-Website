import { SESSION_COOKIE_NAME } from "@civblogs/shared";
import { cookies } from "next/headers";
import { API_URL, ApiError } from "@/lib/api";

/** Server Component / RSC fetch to Fastify with HttpOnly session cookie. */
export async function serverApiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const jar = await cookies();
  const session = jar.get(SESSION_COOKIE_NAME)?.value;

  const headers = new Headers(init.headers);
  if (session) {
    headers.set("authorization", `Bearer ${session}`);
    headers.set(
      "cookie",
      `${SESSION_COOKIE_NAME}=${encodeURIComponent(session)}`,
    );
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    cache: init.cache ?? "no-store",
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.error?.message ?? "Request failed",
      data?.error?.code,
    );
  }

  return data as T;
}
