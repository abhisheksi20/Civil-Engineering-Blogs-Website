"use client";

import {
  FEEDBACK_KIND_LABELS,
  FEEDBACK_MESSAGE_MAX_LENGTH,
  FEEDBACK_PAGE_LABELS,
  FEEDBACK_PAGE_VALUES,
  createFeedbackSchema,
  firstZodErrorMessage,
  type FeedbackPage,
} from "@civblogs/shared";
import { FormEvent, useEffect, useState } from "react";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";
import { ApiError, apiFetch } from "@/lib/api";

function pageFromPath(pathname: string): FeedbackPage | "" {
  if (pathname.startsWith("/articles")) return "reading";
  if (pathname.startsWith("/write")) return "writing";
  if (pathname.startsWith("/bookmarks")) return "saved";
  if (pathname.startsWith("/u/")) return "profile";
  if (pathname.startsWith("/login")) return "sign-in";
  if (pathname.startsWith("/register")) return "join";
  if (pathname.startsWith("/privacy")) return "privacy";
  if (pathname === "/") return "stories";
  return "";
}

export function FeedbackForm() {
  const [kind, setKind] = useState<"bug" | "suggestion">("suggestion");
  const [message, setMessage] = useState("");
  const [page, setPage] = useState<FeedbackPage | "">("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const ref = document.referrer;
    if (!ref) return;
    try {
      const url = new URL(ref);
      if (url.origin !== window.location.origin) return;
      const match = pageFromPath(url.pathname);
      if (match) setPage(match);
    } catch {
      // A referrer the browser could not read is left as "choose a page".
    }
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const parsed = createFeedbackSchema.safeParse({
      kind,
      message,
      page: page || undefined,
    });
    if (!parsed.success) {
      setError(firstZodErrorMessage(parsed.error));
      return;
    }
    setSending(true);
    try {
      await apiFetch("/api/feedback", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We could not send that. Please try again.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-lg">
        <h1 className="font-serif text-3xl text-ink">Thank you</h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">
          We have your note. If we reply, it will come to the email on your account.
        </p>
      </div>
    );
  }

  const remaining = FEEDBACK_MESSAGE_MAX_LENGTH - message.trim().length;

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-lg" noValidate>
      <h1 className="font-serif text-3xl text-ink">Tell us</h1>
      <p className="mt-2 text-base leading-relaxed text-ink-muted">
        Write if something is hard to use, or if you want something added. We read every note.
      </p>
      {error ? <AlertBanner className="mt-4" message={error} /> : null}

      <fieldset className="mt-6">
        <legend className="text-base font-medium text-ink">What do you want to tell us?</legend>
        <div className="mt-3 space-y-3">
          {(
            [
              ["suggestion", FEEDBACK_KIND_LABELS.suggestion],
              ["bug", FEEDBACK_KIND_LABELS.bug],
            ] as const
          ).map(([value, label]) => (
            <label key={value} className="flex cursor-pointer items-center gap-3 text-base text-ink">
              <input
                type="radio"
                name="kind"
                value={value}
                checked={kind === value}
                onChange={() => setKind(value)}
                className="size-4 accent-primary"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <label htmlFor="feedback-page" className="mt-6 block text-base font-medium text-ink">
        Where were you?
      </label>
      <select
        id="feedback-page"
        name="page"
        required
        value={page}
        onChange={(event) => setPage(event.target.value as FeedbackPage | "")}
        className="mt-2 h-11 w-full rounded-xl border border-line bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg px-3 text-base text-ink"
      >
        <option value="">Choose a page</option>
        {FEEDBACK_PAGE_VALUES.map((value) => (
          <option key={value} value={value}>
            {FEEDBACK_PAGE_LABELS[value]}
          </option>
        ))}
      </select>

      <label htmlFor="feedback-message" className="mt-6 block text-base font-medium text-ink">
        What should we know?
      </label>
      <textarea
        id="feedback-message"
        name="message"
        required
        maxLength={FEEDBACK_MESSAGE_MAX_LENGTH}
        rows={6}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        className="mt-2 w-full rounded-xl border border-line bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg p-3 text-base leading-relaxed text-ink"
        placeholder="For example: I could not find stories about concrete, or a page did not open."
      />
      <p className="mt-1 text-sm text-ink-muted">{remaining} characters left</p>

      <Button type="submit" className="mt-6" loading={sending} disabled={sending}>
        Send
      </Button>
    </form>
  );
}
