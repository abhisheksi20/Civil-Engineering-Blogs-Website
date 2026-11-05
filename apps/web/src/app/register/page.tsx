"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import {
  AUTH_DISPLAY_NAME_MAX_LENGTH,
  AUTH_DISPLAY_NAME_MIN_LENGTH,
  AUTH_PASSWORD_MAX_LENGTH,
  AUTH_PASSWORD_MIN_LENGTH,
  AUTH_USERNAME_MAX_LENGTH,
  AUTH_USERNAME_MIN_LENGTH,
  firstZodErrorMessage,
  registerSchema,
} from "@civblogs/shared";
import { syncAuthFromSession } from "@/lib/auth-client";
import { ApiError, apiFetch } from "@/lib/api";
import { useAuthStore, type AuthUser } from "@/stores/auth-store";

const fieldClass =
  "mt-1 h-10 w-full rounded-xl border border-line bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg px-3 text-ink placeholder:text-ink-muted";

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const setLoaded = useAuthStore((s) => s.setLoaded);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = registerSchema.safeParse({
      displayName: form.get("displayName"),
      username: form.get("username"),
      password: form.get("password"),
    });
    if (!parsed.success) {
      setError(firstZodErrorMessage(parsed.error));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ user: AuthUser }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      if (!data.user) {
        throw new ApiError(502, "Invalid registration response from server");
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
      router.push("/write");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-line bg-surface p-6 shadow-elevate">
      <h1 className="font-serif text-3xl">Join CivBlogs</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Already have an account?{" "}
        <Link href="/login" className="text-ink underline">
          Sign in
        </Link>
      </p>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        Choose a user name and a password. An email is not required. If you forget the
        password before an email is added, the account cannot be recovered. Read the{" "}
        <Link href="/privacy" className="text-ink underline">
          privacy notice
        </Link>
        .
      </p>
      <form className="mt-6 space-y-4" onSubmit={(event) => void onSubmit(event)}>
        <label className="block text-sm">
          Display name
          <input
            name="displayName"
            required
            minLength={AUTH_DISPLAY_NAME_MIN_LENGTH}
            maxLength={AUTH_DISPLAY_NAME_MAX_LENGTH}
            autoComplete="name"
            placeholder="Your name"
            className={fieldClass}
          />
          <span className="mt-1 block text-xs text-ink-muted">
            Shown on stories. More than one person can use the same display name.
          </span>
        </label>
        <label className="block text-sm">
          User name
          <input
            name="username"
            required
            minLength={AUTH_USERNAME_MIN_LENGTH}
            maxLength={AUTH_USERNAME_MAX_LENGTH}
            autoComplete="username"
            spellCheck={false}
            placeholder="yourname"
            className={fieldClass}
          />
          <span className="mt-1 block text-xs text-ink-muted">
            Letters, numbers, and single hyphens. This is how you sign in.
          </span>
        </label>
        <PasswordInput
          label="Password"
          name="password"
          required
          minLength={AUTH_PASSWORD_MIN_LENGTH}
          maxLength={AUTH_PASSWORD_MAX_LENGTH}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          className="placeholder:text-ink-muted"
        />
        {error ? <AlertBanner message={error} variant="error" /> : null}
        <Button type="submit" loading={loading} className="w-full hover:text-primary-foreground">
          Create account
        </Button>
      </form>
    </div>
  );
}
