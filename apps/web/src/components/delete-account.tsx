"use client";

import {
  AUTH_USERNAME_STORED_MAX_LENGTH,
  deleteAccountSchema,
  firstZodErrorMessage,
} from "@civblogs/shared";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";
import { ApiError, apiFetch } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

export function DeleteAccount({ profileSlug }: { profileSlug: string }) {
  const user = useAuthStore((s) => s.user);
  const loaded = useAuthStore((s) => s.loaded);
  const setUser = useAuthStore((s) => s.setUser);
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  if (!loaded || user?.slug !== profileSlug) return null;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = deleteAccountSchema.safeParse({ username });
    if (!parsed.success) {
      setError(firstZodErrorMessage(parsed.error));
      return;
    }
    setDeleting(true);
    setError(null);
    try {
      await apiFetch("/api/auth/account", {
        method: "DELETE",
        body: JSON.stringify(parsed.data),
      });
      setUser(null);
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete the account");
      setDeleting(false);
    }
  }

  return (
    <section className="mt-12 border-t border-line pt-8">
      <h2 className="font-serif text-2xl text-ink">Delete account</h2>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-muted">
        This removes the profile, sessions, stories, and comments. Type your login name to confirm.
      </p>
      <form onSubmit={(event) => void onSubmit(event)} className="mt-4 max-w-md space-y-3">
        <label className="block text-sm text-ink-soft">
          Login name
          <input
            type="text"
            name="username"
            autoComplete="username"
            spellCheck={false}
            maxLength={AUTH_USERNAME_STORED_MAX_LENGTH}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="mt-1 h-10 w-full rounded-xl border border-line bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg px-3 text-ink"
          />
        </label>
        {error ? <AlertBanner message={error} onDismiss={() => setError(null)} /> : null}
        <Button type="submit" variant="outline" loading={deleting} disabled={deleting}>
          Delete my account
        </Button>
      </form>
    </section>
  );
}
