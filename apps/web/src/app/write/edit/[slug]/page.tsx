"use client";

import type { TipTapDoc } from "@civblogs/shared";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { WriteEditorSkeleton } from "@/components/skeletons/write-editor-skeleton";
import {
  WriteArticleForm,
  type WriteArticleInitial,
} from "@/components/write-article-form";
import { AlertBanner } from "@/components/ui/alert-banner";
import { ApiError, apiFetch } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

type LoadedArticle = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  content: TipTapDoc;
  domains: string[];
  tags: string[];
  contentType: string;
  status: string;
  authorId: string;
  seriesTitle?: string;
  seriesPart?: number | null;
};

export default function EditArticlePage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const authLoaded = useAuthStore((s) => s.loaded);
  const [initial, setInitial] = useState<WriteArticleInitial | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params.slug) return;
    if (!authLoaded) return;

    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(`/write/edit/${params.slug}`)}`);
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch<{ article: LoadedArticle }>(
          `/api/articles/by-slug/${params.slug}`,
        );
        if (cancelled) return;

        if (data.article.authorId !== user!.id) {
          setError("You can only edit your own articles.");
          setInitial(null);
          return;
        }

        const status =
          data.article.status === "published" ? "published" : "draft";
        setInitial({
          articleId: data.article.id,
          slug: data.article.slug,
          title: data.article.title,
          subtitle: data.article.subtitle ?? "",
          content: data.article.content,
          domains: data.article.domains,
          tags: data.article.tags ?? [],
          contentType: data.article.contentType,
          status,
          seriesTitle: data.article.seriesTitle ?? "",
          seriesPart: data.article.seriesPart ?? null,
        });
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Could not load article");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [params.slug, user, authLoaded, router]);

  if (!authLoaded || loading) {
    return <WriteEditorSkeleton />;
  }

  if (error) {
    return (
      <div className="py-4">
        <AlertBanner title="Editor unavailable" message={error} variant="error" />
        <p className="mt-4 text-sm">
          <Link href="/" className="text-ink underline">
            Back to home
          </Link>
        </p>
      </div>
    );
  }

  if (!initial) {
    return <WriteEditorSkeleton />;
  }

  return <WriteArticleForm mode="edit" initial={initial} />;
}
