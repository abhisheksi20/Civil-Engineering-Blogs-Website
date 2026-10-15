"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import {
  AUTH_DISPLAY_NAME_MAX_LENGTH,
  AUTH_DISPLAY_NAME_MIN_LENGTH,
  AUTH_EMAIL_CODE_LENGTH,
  AUTH_EMAIL_MAX_LENGTH,
  AUTH_PASSWORD_MAX_LENGTH,
  AUTH_PASSWORD_MIN_LENGTH,
  emailVerificationRequestSchema,
  firstZodErrorMessage,
  registerDetailsSchema,
  registerSchema,
} from "@civblogs/shared";
import { syncAuthFromSession } from "@/lib/auth-client";
import { ApiError, apiFetch } from "@/lib/api";
import { useAuthStore, type AuthUser } from "@/stores/auth-store";

const fieldClass = "mt-1 h-10 w-full rounded-md border border-neutral-200 px-3";

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const setLoaded = useAuthStore((s) => s.setLoaded);
  const [step, setStep] = useState<"details" | "code">("details");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resendAt, setResendAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!resendAt || resendAt <= Date.now()) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [resendAt]);

  const resendWaitSec =
    resendAt && resendAt > now ? Math.ceil((resendAt - now) / 1000) : 0;

  async function sendCode() {
    const details = registerDetailsSchema.safeParse({ displayName, email, password });
    if (!details.success) {
      setError(firstZodErrorMessage(details.error));
      return;
    }
    const emailOnly = emailVerificationRequestSchema.safeParse({ email: details.data.email });
    if (!emailOnly.success) {
      setError(firstZodErrorMessage(emailOnly.error));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ resendAvailableAt: string }>("/api/auth/email-verifications", {
        method: "POST",
        body: JSON.stringify(emailOnly.data),
      });
      setEmail(details.data.email);
      setDisplayName(details.data.displayName);
      setResendAt(new Date(data.resendAvailableAt).getTime());
      setStep("code");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send the verification code");
    } finally {
      setLoading(false);
    }
  }

  async function createAccount() {
    const parsed = registerSchema.safeParse({ displayName, email, password, code });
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

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step === "details") {
      void sendCode();
      return;
    }
    void createAccount();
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
      <p className="mt-2 text-sm text-neutral-500">
        Creating an account stores your email so we can send a verification code. Read the{" "}
        <Link href="/privacy" className="text-neutral-900 underline">
          privacy notice
        </Link>
        .
      </p>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        {step === "details" ? (
          <>
            <label className="block text-sm">
              Display name
              <input
                name="displayName"
                required
                minLength={AUTH_DISPLAY_NAME_MIN_LENGTH}
                maxLength={AUTH_DISPLAY_NAME_MAX_LENGTH}
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                className={fieldClass}
              />
            </label>
            <label className="block text-sm">
              Email
              <input
                name="email"
                type="email"
                required
                maxLength={AUTH_EMAIL_MAX_LENGTH}
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={fieldClass}
              />
            </label>
            <PasswordInput
              label="Password"
              name="password"
              required
              minLength={AUTH_PASSWORD_MIN_LENGTH}
              maxLength={AUTH_PASSWORD_MAX_LENGTH}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </>
        ) : (
          <>
            <p className="text-sm text-neutral-600">
              Enter the {AUTH_EMAIL_CODE_LENGTH}-digit code sent to{" "}
              <span className="font-medium text-neutral-900">{email}</span>. It expires in 10
              minutes.
            </p>
            <label className="block text-sm">
              Verification code
              <input
                name="code"
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                minLength={AUTH_EMAIL_CODE_LENGTH}
                maxLength={AUTH_EMAIL_CODE_LENGTH}
                pattern={`\\d{${AUTH_EMAIL_CODE_LENGTH}}`}
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, AUTH_EMAIL_CODE_LENGTH))}
                className={fieldClass}
              />
            </label>
          </>
        )}
        {error ? <AlertBanner message={error} variant="error" /> : null}
        {step === "details" ? (
          <Button type="submit" loading={loading} className="w-full hover:text-white">
            Send verification code
          </Button>
        ) : (
          <>
            <Button type="submit" loading={loading} className="w-full hover:text-white">
              Create account
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={loading || resendWaitSec > 0}
              onClick={() => void sendCode()}
              className="w-full"
            >
              {resendWaitSec > 0 ? `Resend code in ${resendWaitSec}s` : "Resend code"}
            </Button>
            <button
              type="button"
              className="w-full text-sm text-neutral-900 underline"
              onClick={() => {
                setStep("details");
                setCode("");
                setError(null);
              }}
            >
              Use a different email
            </button>
          </>
        )}
      </form>
    </div>
  );
}
