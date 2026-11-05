"use client";

import {
  SOCIAL_LINK_KEYS,
  SOCIAL_LINK_LABELS,
  SOCIAL_URL_MAX_LENGTH,
  firstZodErrorMessage,
  updateProfileSchema,
  type SocialLinkKey,
} from "@civblogs/shared";
import { Facebook, Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";
import { ApiError, apiFetch } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

export type ProfileSocialLinks = Record<SocialLinkKey, string>;

const ICONS = {
  linkedin: Linkedin,
  facebook: Facebook,
  x: Twitter,
  instagram: Instagram,
  youtube: Youtube,
} as const;

const PLACEHOLDERS: Record<SocialLinkKey, string> = {
  linkedin: "https://www.linkedin.com/in/your-name",
  facebook: "https://www.facebook.com/your-page",
  x: "https://x.com/your-name",
  instagram: "https://www.instagram.com/your-name",
  youtube: "https://www.youtube.com/@your-name",
};

function filledLinks(links: ProfileSocialLinks) {
  return SOCIAL_LINK_KEYS.filter((key) => links[key].trim() !== "");
}

export function ProfileSocialLinks({
  profileSlug,
  social,
}: {
  profileSlug: string;
  social?: Partial<ProfileSocialLinks> | null;
}) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const loaded = useAuthStore((s) => s.loaded);
  const isOwner = loaded && user?.slug === profileSlug;
  const initialLinks: ProfileSocialLinks = {
    linkedin: social?.linkedin ?? "",
    facebook: social?.facebook ?? "",
    x: social?.x ?? "",
    instagram: social?.instagram ?? "",
    youtube: social?.youtube ?? "",
  };
  const [links, setLinks] = useState(initialLinks);
  const [savedLinks, setSavedLinks] = useState(initialLinks);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const visible = filledLinks(savedLinks);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    const parsed = updateProfileSchema.safeParse({ social: links });
    if (!parsed.success) {
      setError(firstZodErrorMessage(parsed.error));
      return;
    }
    setSaving(true);
    try {
      const data = await apiFetch<{ user: { social: ProfileSocialLinks } }>("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({ social: parsed.data.social }),
      });
      setLinks(data.user.social);
      setSavedLinks(data.user.social);
      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We could not save those links.");
    } finally {
      setSaving(false);
    }
  }

  if (visible.length === 0 && !isOwner) return null;

  return (
    <section className="mt-8">
      {visible.length > 0 ? (
        <nav aria-label="Social pages" className="flex flex-wrap gap-2">
          {visible.map((key) => {
            const Icon = ICONS[key];
            return (
              <a
                key={key}
                href={savedLinks[key]}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={SOCIAL_LINK_LABELS[key]}
                className="inline-flex size-10 items-center justify-center rounded-full text-ink hover:bg-primary hover:text-primary-foreground"
              >
                <Icon className="size-5" aria-hidden />
              </a>
            );
          })}
        </nav>
      ) : null}

      {isOwner ? (
        <form onSubmit={onSubmit} className="mt-6 max-w-lg" noValidate>
          <h2 className="font-serif text-2xl text-ink">Where can people find you?</h2>
          <p className="mt-2 text-sm text-ink-muted">
            These are optional. Leave a box empty to hide that icon.
          </p>
          {error ? <AlertBanner className="mt-4" message={error} /> : null}
          {saved ? (
            <p className="mt-4 text-sm text-ink-muted">Saved.</p>
          ) : null}
          <div className="mt-4 space-y-3">
            {SOCIAL_LINK_KEYS.map((key) => (
              <label key={key} className="block text-sm text-ink" htmlFor={`social-${key}`}>
                {SOCIAL_LINK_LABELS[key]} page
                <input
                  id={`social-${key}`}
                  name={key}
                  type="url"
                  inputMode="url"
                  maxLength={SOCIAL_URL_MAX_LENGTH}
                  value={links[key]}
                  placeholder={PLACEHOLDERS[key]}
                  onChange={(event) => {
                    setSaved(false);
                    setLinks((current) => ({ ...current, [key]: event.target.value }));
                  }}
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg px-3 text-sm text-ink"
                />
              </label>
            ))}
          </div>
          <Button type="submit" className="mt-4" loading={saving} disabled={saving}>
            Save links
          </Button>
        </form>
      ) : null}
    </section>
  );
}
