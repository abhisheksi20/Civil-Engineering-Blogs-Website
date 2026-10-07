import { apiFetch } from "@/lib/api";
import { getSessionToken, setSessionToken } from "@/lib/session-token";
import { useAuthStore, type AuthUser } from "@/stores/auth-store";

/** Load the current user using the stored session token (Bearer). */
export async function syncAuthFromSession(): Promise<AuthUser | null> {
  const { setUser, setLoaded } = useAuthStore.getState();
  const tokenAtStart = getSessionToken();
  if (!tokenAtStart) {
    setUser(null);
    setLoaded(true);
    return null;
  }

  try {
    const data = await apiFetch<{ user: AuthUser }>("/api/auth/me");
    setUser(data.user);
    setLoaded(true);
    return data.user;
  } catch {
    // Ignore stale 401s from a /me that started before login (common on slow prod API).
    if (getSessionToken() === tokenAtStart) {
      setSessionToken(null);
      setUser(null);
    }
    setLoaded(true);
    return null;
  }
}
