"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import {
  AUTH_PASSWORD_MAX_LENGTH,
  AUTH_USERNAME_STORED_MAX_LENGTH,
  firstZodErrorMessage,
  loginSchema,
} from "@civblogs/shared";
import { syncAuthFromSession } from "@/lib/auth-client";
import { ApiError, apiFetch } from "@/lib/api";
import { useAuthStore, type AuthUser } from "@/stores/auth-store";

function nextPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);
  const setLoaded = useAuthStore((s) => s.setLoaded);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void syncAuthFromSession().then((existing) => {
      if (cancelled) return;
      if (existing) {
        window.location.replace(nextPath(searchParams.get("next")));
        return;
      }
      setSessionChecked(true);
    });
    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const parsed = loginSchema.safeParse({
      username: form.get("username"),
      password: form.get("password"),
    });
    if (!parsed.success) {
      setError(firstZodErrorMessage(parsed.error));
      setLoading(false);
      return;
    }
    try {
      const data = await apiFetch<{ user: AuthUser }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      if (!data.user) {
        throw new ApiError(502, "Invalid sign-in response from server");
      }
      setUser(data.user);
      setLoaded(true);
      const verified = await syncAuthFromSession();
      if (!verified) {
        throw new ApiError(
          401,
          "Session could not be verified. Check web service API_URL and API health.",
        );
      }
      const next = searchParams.get("next");
      router.push(next?.startsWith("/") ? next : "/");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  if (!sessionChecked) return null;

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-line bg-surface p-6 shadow-elevate">
      <h1 className="font-serif text-3xl">Sign in</h1>
      <p className="mt-2 text-sm text-ink-muted">
        New here?{" "}
        <Link href="/register" className="text-ink underline">
          Create an account
        </Link>
      </p>
      <p className="mt-2 text-sm text-ink-muted">
        <Link href="/privacy" className="text-ink underline">
          Privacy notice
        </Link>
      </p>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <label className="block text-sm">
          User name
          <input
            name="username"
            type="text"
            required
            maxLength={AUTH_USERNAME_STORED_MAX_LENGTH}
            autoComplete="username"
            spellCheck={false}
            placeholder="yourname"
            className="mt-1 h-10 w-full rounded-xl border border-line bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg px-3 text-ink placeholder:text-ink-muted"
          />
        </label>
        <PasswordInput
          label="Password"
          name="password"
          required
          maxLength={AUTH_PASSWORD_MAX_LENGTH}
          autoComplete="current-password"
          placeholder="Your password"
          className="placeholder:text-ink-muted"
        />
        {error ? <AlertBanner message={error} variant="error" /> : null}
        <Button type="submit" loading={loading} className="w-full">
          Sign in
        </Button>
      </form>
    </div>
  );
}
