import { apiFetch } from "@/lib/api";
import { useAuthStore, type AuthUser } from "@/stores/auth-store";

/** Load the current user using the HttpOnly session cookie (via BFF). */
export async function syncAuthFromSession(): Promise<AuthUser | null> {
  const { setUser, setLoaded } = useAuthStore.getState();

  try {
    const data = await apiFetch<{ user: AuthUser }>("/api/auth/me");
    setUser(data.user);
    setLoaded(true);
    return data.user;
  } catch {
    setUser(null);
    setLoaded(true);
    return null;
  }
}
