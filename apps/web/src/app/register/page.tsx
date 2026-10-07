"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";
import { syncAuthFromSession } from "@/lib/auth-client";
import { ApiError, apiFetch } from "@/lib/api";
import { setSessionToken } from "@/lib/session-token";
import { useAuthStore, type AuthUser } from "@/stores/auth-store";

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const setLoaded = useAuthStore((s) => s.setLoaded);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    try {
      const data = await apiFetch<{ user: AuthUser; sessionToken: string }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          displayName: form.get("displayName"),
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      if (!data.sessionToken || !data.user) {
        throw new ApiError(502, "Invalid registration response from server");
      }
      setSessionToken(data.sessionToken);
      setUser(data.user);
      setLoaded(true);
      const verified = await syncAuthFromSession();
      if (!verified) {
        throw new ApiError(
          401,
          "Session could not be verified. Check web service API_URL and API health.",
        );
      }
      router.push("/write");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-xl border border-neutral-200 bg-white p-6">
      <h1 className="font-serif text-3xl">Join CivBlogs</h1>
      <p className="mt-2 text-sm text-neutral-500">
        Already have an account?{" "}
        <Link href="/login" className="text-neutral-900 underline">
          Sign in
        </Link>
      </p>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <label className="block text-sm">
          Display name
          <input
            name="displayName"
            required
            minLength={2}
            className="mt-1 h-10 w-full rounded-md border border-neutral-200 px-3"
          />
        </label>
        <label className="block text-sm">
          Email
          <input
            name="email"
            type="email"
            required
            className="mt-1 h-10 w-full rounded-md border border-neutral-200 px-3"
          />
        </label>
        <label className="block text-sm">
          Password
          <input
            name="password"
            type="password"
            required
            minLength={8}
            className="mt-1 h-10 w-full rounded-md border border-neutral-200 px-3"
          />
        </label>
        {error ? <AlertBanner message={error} variant="error" /> : null}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Creating…" : "Create account"}
        </Button>
      </form>
    </div>
  );
}
