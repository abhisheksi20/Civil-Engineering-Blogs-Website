"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import {
  AUTH_EMAIL_MAX_LENGTH,
  AUTH_PASSWORD_MAX_LENGTH,
  firstZodErrorMessage,
  loginSchema,
} from "@civblogs/shared";
import { syncAuthFromSession } from "@/lib/auth-client";
import { ApiError, apiFetch } from "@/lib/api";
import { useAuthStore, type AuthUser } from "@/stores/auth-store";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);
  const setLoaded = useAuthStore((s) => s.setLoaded);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const parsed = loginSchema.safeParse({
      email: form.get("email"),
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

  return (
    <div className="mx-auto max-w-md rounded-xl border border-neutral-200 bg-white p-6">
      <h1 className="font-serif text-3xl">Sign in</h1>
      <p className="mt-2 text-sm text-neutral-500">
        New here?{" "}
        <Link href="/register" className="text-neutral-900 underline">
          Create an account
        </Link>
      </p>
      <p className="mt-2 text-sm text-neutral-500">
        <Link href="/privacy" className="text-neutral-900 underline">
          Privacy notice
        </Link>
      </p>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <label className="block text-sm">
          Email
          <input
            name="email"
            type="email"
            required
            maxLength={AUTH_EMAIL_MAX_LENGTH}
            autoComplete="email"
            className="mt-1 h-10 w-full rounded-md border border-neutral-200 px-3"
          />
        </label>
        <PasswordInput
          label="Password"
          name="password"
          required
          maxLength={AUTH_PASSWORD_MAX_LENGTH}
          autoComplete="current-password"
        />
        {error ? <AlertBanner message={error} variant="error" /> : null}
        <Button type="submit" loading={loading} className="w-full">
          Sign in
        </Button>
      </form>
    </div>
  );
}
