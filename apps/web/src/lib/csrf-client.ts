import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from "@civblogs/shared";

/** Read CSRF token from document.cookie (non-HttpOnly cookie set by middleware). */
export function getCsrfToken(): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${CSRF_COOKIE_NAME}=`;
  for (const part of document.cookie.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return null;
}

export { CSRF_HEADER_NAME };
