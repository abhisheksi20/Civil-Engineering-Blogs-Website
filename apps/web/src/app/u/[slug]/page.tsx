import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import type { ArticleCardData } from "@/components/article-card";
import { AlertBanner } from "@/components/ui/alert-banner";
import { ProfileDrafts } from "@/components/profile-drafts";
import { ProfilePublishedArticles } from "@/components/profile-published-articles";
import { ProfileReadingHistory } from "@/components/profile-reading-history";
import { DeleteAccount } from "@/components/delete-account";
import { ProfileSocialLinks, type ProfileSocialLinks as SocialLinks } from "@/components/profile-social-links";
import { API_URL } from "@/lib/api";

export const dynamic = "force-dynamic";

const getProfile = cache(async (slug: string) => {
  try {
    const res = await fetch(`${API_URL}/api/users/${slug}`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json() as Promise<{
    user: {
      id: string;
      displayName: string;
      slug: string;
      bio: string;
      headline: string;
      social: SocialLinks;
    };
  }>;
  } catch {
    return null;
  }
});

async function getArticles(authorId: string) {
  try {
    const res = await fetch(`${API_URL}/api/articles?authorId=${authorId}`, {
      cache: "no-store",
    });
    if (!res.ok) return { items: [] as ArticleCardData[] };
    return res.json() as Promise<{ items: ArticleCardData[] }>;
  } catch {
    return { items: [] as ArticleCardData[] };
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getProfile(slug);
  if (!profile) {
    return {
      title: { absolute: "Profile not found — CivBlogs" },
      robots: { index: false, follow: false },
    };
  }
  const about =
    profile.user.headline.trim() ||
    profile.user.bio.trim() ||
    `Stories by ${profile.user.displayName} on CivBlogs`;
  return {
    title: { absolute: `${profile.user.displayName} — CivBlogs` },
    description: about.slice(0, 160),
    alternates: { canonical: `/u/${profile.user.slug}` },
  };
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = await getProfile(slug);
  if (!profile) {
    return (
      <AlertBanner title="Profile not found" message="This user doesn’t exist or was removed." variant="error" />
    );
  }

  const articles = await getArticles(profile.user.id);

  return (
    <div>
      <h1 className="font-serif text-4xl text-ink">{profile.user.displayName}</h1>
      {profile.user.headline ? (
        <p className="mt-2 text-lg text-ink-muted">{profile.user.headline}</p>
      ) : null}
      {profile.user.bio ? <p className="mt-4 text-ink">{profile.user.bio}</p> : null}

      <h2 className="mt-10 font-serif text-2xl text-ink">Published articles</h2>
      <ProfilePublishedArticles profileSlug={slug} items={articles.items} />

      <ProfileSocialLinks profileSlug={slug} social={profile.user.social} />

      <ProfileDrafts profileSlug={slug} />

      <ProfileReadingHistory profileSlug={slug} />

      <DeleteAccount profileSlug={slug} />

      <p className="mt-6 text-sm">
        <Link href="/" className="text-ink underline">
          Back to feed
        </Link>
      </p>
    </div>
  );
}
