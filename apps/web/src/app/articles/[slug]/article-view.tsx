"use client";

import type { TipTapDoc } from "@civblogs/shared";
import {
  COMMENT_BODY_MAX_LENGTH,
  createCommentSchema,
} from "@civblogs/shared";
import Link from "next/link";
import {
  BookOpen,
  Bookmark,
  Clock,
  Eye,
  FileText,
  Flag,
  Heart,
  LogIn,
  MessageSquare,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { m } from "motion/react";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { StoryHtml } from "@/components/story-html";
import { FigureLightbox } from "@/components/figure-lightbox";
import { HeadingAnchors } from "@/components/heading-anchors";
import { ReadingMode } from "@/components/reading-mode";
import { SeriesNav, type ArticleSeries } from "@/components/series-nav";
import { ArticlePageSkeleton } from "@/components/skeletons/article-page-skeleton";
import { Button } from "@/components/ui/button";
import { AlertBanner } from "@/components/ui/alert-banner";
import { ApiError, apiFetch } from "@/lib/api";
import { fadeUp, motionEase } from "@/lib/motion-presets";
import { canResume, readingSessionOpen, readingTimeLabel, setReadingSession } from "@/lib/reading";
import { notifyFromError, notifySuccess } from "@/lib/notify";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export type Article = {
  id: string;
  title: string;
  subtitle?: string;
  slug: string;
  content: TipTapDoc;
  domains: string[];
  tags: string[];
  contentType: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  wordCount: number;
  status: string;
  author?: { displayName: string; slug: string };
  authorId: string;
  viewerHasLiked?: boolean;
  viewerHasBookmarked?: boolean;
  viewerFollowsAuthor?: boolean;
  viewerProgress?: number | null;
  series?: ArticleSeries | null;
};

type LikeResponse = {
  liked: boolean;
  created?: boolean;
  removed?: boolean;
  likeCount: number;
};

type BookmarkResponse = {
  bookmarked: boolean;
  created?: boolean;
  removed?: boolean;
};

type FollowResponse = {
  following: boolean;
  created?: boolean;
  removed?: boolean;
};

const engagedChipClass = cn(
  "bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground",
);

const iconSm = "size-3.5 shrink-0";

type Comment = {
  id: string;
  parentId: string | null;
  rootId: string | null;
  depth: number;
  replyCount: number;
  body: string;
  createdAt: string;
  author?: { id: string; displayName: string; slug: string };
};

function groupCommentsByRoot(comments: Comment[]) {
  const roots = comments.filter((c) => c.parentId == null);
  const repliesByParent = new Map<string, Comment[]>();
  for (const c of comments) {
    if (!c.parentId) continue;
    const list = repliesByParent.get(c.parentId) ?? [];
    list.push(c);
    repliesByParent.set(c.parentId, list);
  }
  return { roots, repliesByParent };
}

function CommentBox({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <textarea
        value={value}
        maxLength={COMMENT_BODY_MAX_LENGTH}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-24 w-full rounded-xl border border-line bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg p-3 text-sm text-ink"
        placeholder={placeholder}
      />
      <p className="mt-1 text-xs text-neutral-500">
        {value.trim().length} / {COMMENT_BODY_MAX_LENGTH}
      </p>
    </div>
  );
}

function CommentAuthorLine({ author }: { author?: Comment["author"] }) {
  return (
    <p className="text-sm font-medium text-ink">
      {author ? (
        <Link href={`/u/${author.slug}`} className="hover:underline">
          {author.displayName}
        </Link>
      ) : (
        "Reader"
      )}
    </p>
  );
}

export function ArticleView({
  initialArticle,
  initialError = null,
}: {
  initialArticle: Article | null;
  initialError?: string | null;
}) {
  const params = useParams<{ slug: string }>();
  const user = useAuthStore((s) => s.user);
  const [article, setArticle] = useState<Article | null>(initialArticle);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentBody, setCommentBody] = useState("");
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const [loadError, setLoadError] = useState<string | null>(initialError);
  const [commentsError, setCommentsError] = useState<string | null>(null);
  const [commentsReady, setCommentsReady] = useState(false);
  const [loading, setLoading] = useState(!initialArticle && !initialError);
  const [liked, setLiked] = useState(Boolean(initialArticle?.viewerHasLiked));
  const [saved, setSaved] = useState(Boolean(initialArticle?.viewerHasBookmarked));
  const [following, setFollowing] = useState(Boolean(initialArticle?.viewerFollowsAuthor));
  const [engagingAction, setEngagingAction] = useState<
    null | "like" | "bookmark" | "follow"
  >(null);
  const [commentPosting, setCommentPosting] = useState(false);
  const [reading, setReading] = useState(false);
  const [pageProgress, setPageProgress] = useState(0);
  const [resumed, setResumed] = useState(false);
  const articleBodyRef = useRef<HTMLDivElement>(null);
  const restoredRef = useRef(false);
  const allowSaveRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!params.slug) return;
    let cancelled = false;

    async function loadComments(next: Article) {
      if (next.status !== "published") {
        if (!cancelled) {
          setComments([]);
          setCommentsReady(true);
        }
        return;
      }
      try {
        const c = await apiFetch<{ comments: Comment[] }>(`/api/articles/${next.id}/comments`);
        if (!cancelled) setComments(c.comments);
      } catch (err) {
        if (!cancelled) {
          setComments([]);
          setCommentsError(err instanceof ApiError ? err.message : "Could not load comments");
        }
      } finally {
        if (!cancelled) setCommentsReady(true);
      }
    }

    function apply(next: Article) {
      setArticle(next);
      setLiked(Boolean(next.viewerHasLiked));
      setSaved(Boolean(next.viewerHasBookmarked));
      setFollowing(Boolean(next.viewerFollowsAuthor));
      setCommentsError(null);
      setLoadError(null);
      setLoading(false);
    }

    if (initialError) {
      setArticle(null);
      setComments([]);
      setCommentsReady(true);
      setLoadError(initialError);
      setLoading(false);
      return;
    }

    setCommentsReady(false);

    if (initialArticle && initialArticle.slug === params.slug) {
      apply(initialArticle);
      void loadComments(initialArticle);
      return () => {
        cancelled = true;
      };
    }

    (async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const data = await apiFetch<{ article: Article }>(`/api/articles/by-slug/${params.slug}`);
        if (cancelled) return;
        apply(data.article);
        await loadComments(data.article);
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : "Failed to load article");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [params.slug, initialArticle, initialError]);

  useEffect(() => {
    if (!article) return;
    setReading(readingSessionOpen());
  }, [article]);

  useEffect(() => {
    restoredRef.current = false;
    allowSaveRef.current = false;
    setResumed(false);
  }, [params.slug]);

  useEffect(() => {
    if (!article || restoredRef.current) return;
    let stopped = false;
    const saved = article.viewerProgress ?? null;
    const hash = window.location.hash.slice(1);

    function finish(didResume: boolean) {
      if (stopped) return;
      restoredRef.current = true;
      allowSaveRef.current = true;
      if (didResume) setResumed(true);
    }

    function attempt() {
      if (hash) {
        const target = document.getElementById(decodeURIComponent(hash));
        if (!target) return false;
        target.scrollIntoView({ block: "start" });
        finish(false);
        return true;
      }
      if (!canResume(saved)) {
        finish(false);
        return true;
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max < 48) return false;
      window.scrollTo({ top: max * saved });
      finish(true);
      return true;
    }

    if (!attempt()) {
      const observer = new ResizeObserver(() => {
        if (attempt()) observer.disconnect();
      });
      observer.observe(document.body);
      const timer = window.setTimeout(() => {
        finish(false);
        observer.disconnect();
      }, 2500);
      return () => {
        stopped = true;
        observer.disconnect();
        window.clearTimeout(timer);
      };
    }
    return () => {
      stopped = true;
    };
  }, [article]);

  useEffect(() => {
    if (!article || reading) return;
    function readProgress() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max < 48) return null;
      return window.scrollY / max;
    }
    function onScroll() {
      const value = readProgress();
      if (value == null) return;
      setPageProgress(value);
      if (allowSaveRef.current) rememberProgress(value);
    }
    const initial = readProgress();
    if (initial != null) setPageProgress(initial);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [article, reading, user]);

  function openReading() {
    setReadingSession(true);
    setReading(true);
  }

  function closeReading(toComments: boolean) {
    setReadingSession(false);
    setReading(false);
    if (!toComments) return;
    requestAnimationFrame(() => {
      document.getElementById("comments")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function rememberProgress(progress: number) {
    if (!user || !article || article.status !== "published") return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      void apiFetch(`/api/articles/${article.id}/reading-progress`, {
        method: "PATCH",
        body: JSON.stringify({ progress: Math.min(1, Math.max(0, progress)) }),
      }).catch(() => {
        /* progress is best-effort */
      });
    }, 800);
  }

  async function toggleLike() {
    if (!article || !user || engagingAction) return;
    setEngagingAction("like");
    try {
      if (liked) {
        const data = await apiFetch<LikeResponse>(`/api/articles/${article.id}/likes`, {
          method: "DELETE",
        });
        setLiked(false);
        setArticle({ ...article, likeCount: data.likeCount });
      } else {
        const data = await apiFetch<LikeResponse>(`/api/articles/${article.id}/likes`, {
          method: "POST",
        });
        setLiked(true);
        setArticle({ ...article, likeCount: data.likeCount });
        if (data.created) notifySuccess("Thanks for the like");
      }
    } catch (err) {
      notifyFromError(err, "Could not update like");
    } finally {
      setEngagingAction(null);
    }
  }

  async function toggleBookmark() {
    if (!article || !user || engagingAction) return;
    setEngagingAction("bookmark");
    try {
      if (saved) {
        await apiFetch<BookmarkResponse>(`/api/articles/${article.id}/bookmarks`, {
          method: "DELETE",
        });
        setSaved(false);
        notifySuccess("Removed from bookmarks");
      } else {
        const data = await apiFetch<BookmarkResponse>(`/api/articles/${article.id}/bookmarks`, {
          method: "POST",
        });
        setSaved(true);
        if (data.created) notifySuccess("Saved to your bookmarks");
      }
    } catch (err) {
      notifyFromError(err, "Could not update bookmark");
    } finally {
      setEngagingAction(null);
    }
  }

  async function toggleFollow() {
    if (!article || !user || engagingAction) return;
    setEngagingAction("follow");
    try {
      if (following) {
        await apiFetch<FollowResponse>(`/api/users/me/follows/${article.authorId}`, {
          method: "DELETE",
        });
        setFollowing(false);
        notifySuccess("Unfollowed author");
      } else {
        const data = await apiFetch<FollowResponse>(`/api/users/me/follows/${article.authorId}`, {
          method: "POST",
        });
        setFollowing(true);
        if (data.created) notifySuccess("You are now following this author");
      }
    } catch (err) {
      notifyFromError(err, "Could not update follow");
    } finally {
      setEngagingAction(null);
    }
  }

  async function submitComment(parentId?: string) {
    const text = (parentId ? replyBody : commentBody).trim();
    if (!article || !user || !text || commentPosting) return;
    const parsed = createCommentSchema.safeParse({
      body: text,
      ...(parentId ? { parentId } : {}),
    });
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Check the comment and try again.";
      notifyFromError(new Error(message), message);
      return;
    }
    setCommentPosting(true);
    try {
      const data = await apiFetch<{ comment: Comment }>(
        `/api/articles/${article.id}/comments`,
        {
          method: "POST",
          body: JSON.stringify(parsed.data),
        },
      );
      setComments((prev) => {
        const next = [...prev, data.comment];
        if (!parentId) return next;
        return next.map((c) =>
          c.id === parentId ? { ...c, replyCount: c.replyCount + 1 } : c,
        );
      });
      if (parentId) {
        setReplyBody("");
        setReplyingToId(null);
        notifySuccess("Reply posted");
      } else {
        setCommentBody("");
        notifySuccess("Comment posted");
      }
    } catch (err) {
      notifyFromError(err, parentId ? "Could not post reply" : "Could not post comment");
    } finally {
      setCommentPosting(false);
    }
  }

  async function removeComment(comment: Comment) {
    if (!article || commentPosting) return;
    setCommentPosting(true);
    try {
      await apiFetch(`/api/comments/${comment.id}`, { method: "DELETE" });
      const removed = comments.filter(
        (item) => item.id === comment.id || item.parentId === comment.id,
      ).length;
      setComments((prev) =>
        prev
          .filter((item) => item.id !== comment.id && item.parentId !== comment.id)
          .map((item) =>
            item.id === comment.parentId
              ? { ...item, replyCount: Math.max(0, item.replyCount - 1) }
              : item,
          ),
      );
      setArticle((current) =>
        current
          ? { ...current, commentCount: Math.max(0, current.commentCount - removed) }
          : current,
      );
      notifySuccess("Comment deleted");
    } catch (err) {
      notifyFromError(err, "Could not delete comment");
    } finally {
      setCommentPosting(false);
    }
  }

  const { roots, repliesByParent } = useMemo(
    () => groupCommentsByRoot(comments),
    [comments],
  );

  async function report() {
    if (!article || !user) return;
    const reason = window.prompt("Why are you reporting this article?");
    if (!reason?.trim()) return;
    try {
      await apiFetch("/api/moderation/reports", {
        method: "POST",
        body: JSON.stringify({
          targetType: "article",
          targetId: article.id,
          reason: reason.trim(),
        }),
      });
      notifySuccess("Report submitted. Thank you.");
    } catch (err) {
      notifyFromError(err, "Could not submit report");
    }
  }

  if (loading) return <ArticlePageSkeleton />;

  if (loadError) {
    return (
      <div className="py-8">
        <AlertBanner title="Article unavailable" message={loadError} variant="error" />
        <p className="mt-6 text-sm">
          <Link href="/" className="text-ink underline">
            Back to home
          </Link>
        </p>
      </div>
    );
  }

  if (!article) return <ArticlePageSkeleton />;

  const isPublished = article.status === "published";
  const isOwner = Boolean(user && user.id === article.authorId);
  const canEngage = Boolean(user) && !isOwner && isPublished;
  const canComment = Boolean(user) && isPublished;

  const timeLabel = readingTimeLabel(article.wordCount);

  return (
    <m.article
      initial={fadeUp.initial}
      animate={fadeUp.animate}
      transition={{ duration: 0.25, ease: motionEase }}
    >
      {reading ? null : (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-[45] h-1 bg-progress-track" aria-hidden>
          <div className="h-full bg-progress" style={{ width: `${Math.round(pageProgress * 100)}%` }} />
        </div>
      )}
      <p className="text-xs uppercase tracking-wide text-ink-muted">
        {article.contentType.replace("_", " ")} · {article.status}
      </p>
      <h1 className="mt-2 font-serif text-4xl leading-tight text-ink">{article.title}</h1>
      {article.subtitle ? (
        <p className="mt-3 text-xl text-ink-muted">{article.subtitle}</p>
      ) : null}
      {resumed ? (
        <p className="mt-3 text-sm text-ink-muted">Picked up where you left off.</p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-ink-muted">
        {article.author ? (
          <Link href={`/u/${article.author.slug}`} className="font-medium text-ink hover:underline">
            {article.author.displayName}
          </Link>
        ) : null}
        <span className="inline-flex items-center gap-1">
          <FileText className={iconSm} aria-hidden />
          {article.wordCount} words
        </span>
        {timeLabel ? (
          <span className="inline-flex items-center gap-1">
            <Clock className={iconSm} aria-hidden />
            {timeLabel}
          </span>
        ) : null}
        <span className="inline-flex items-center gap-1">
          <Eye className={iconSm} aria-hidden />
          {article.viewCount} views
        </span>
        <span className="inline-flex items-center gap-1">
          <Heart className={iconSm} aria-hidden />
          {article.likeCount} likes
        </span>
      </div>

      {isOwner && article.status === "draft" && user ? (
        <p className="mt-4 text-sm text-ink-muted">
          You are viewing your draft. Edit it from{" "}
          <Link href={`/u/${user.slug}`} className="text-ink underline">
            your profile
          </Link>
          .
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" onClick={openReading}>
          <BookOpen className={iconSm} aria-hidden />
          Read
        </Button>
        {canEngage ? (
          <>
            <Button
              type="button"
              size="sm"
              variant={liked ? "default" : "outline"}
              loading={engagingAction === "like"}
              disabled={engagingAction !== null && engagingAction !== "like"}
              className={liked ? engagedChipClass : undefined}
              onClick={toggleLike}
            >
              {engagingAction !== "like" ? (
                <Heart
                  className={cn(iconSm, liked && "fill-current")}
                  aria-hidden
                />
              ) : null}
              {liked ? "Liked" : "Like"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={saved ? "default" : "outline"}
              loading={engagingAction === "bookmark"}
              disabled={engagingAction !== null && engagingAction !== "bookmark"}
              className={saved ? engagedChipClass : undefined}
              onClick={toggleBookmark}
            >
              {engagingAction !== "bookmark" ? (
                <Bookmark
                  className={cn(iconSm, saved && "fill-current")}
                  aria-hidden
                />
              ) : null}
              {saved ? "Saved" : "Save"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={following ? "default" : "outline"}
              loading={engagingAction === "follow"}
              disabled={engagingAction !== null && engagingAction !== "follow"}
              className={following ? engagedChipClass : undefined}
              onClick={toggleFollow}
            >
              {engagingAction !== "follow" ? (
                following ? (
                  <UserCheck className={iconSm} aria-hidden />
                ) : (
                  <UserPlus className={iconSm} aria-hidden />
                )
              ) : null}
              {following ? "Following" : "Follow author"}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={report}>
              <Flag className={iconSm} aria-hidden />
              Report
            </Button>
          </>
        ) : !user && isPublished ? (
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm text-ink underline"
          >
            <LogIn className={iconSm} aria-hidden />
            Sign in to engage
          </Link>
        ) : null}
      </div>

      <FigureLightbox className="mt-8">
        <div ref={articleBodyRef}>
          <StoryHtml content={article.content} />
          <HeadingAnchors rootRef={articleBodyRef} active={!reading} />
        </div>
        {article.series ? <SeriesNav series={article.series} /> : null}
      </FigureLightbox>

      {isPublished ? (
        <section id="comments" className="mt-12 scroll-mt-24 border-t border-line pt-6">
          <h2 className="font-serif text-2xl text-ink">Comments</h2>
          {commentsError ? (
            <AlertBanner
              className="mt-4"
              message={commentsError}
              variant="warning"
              title="Comments couldn’t load"
            />
          ) : null}
          <div className="mt-4 space-y-4">
            {commentsReady && comments.length === 0 && !commentsError ? (
              <p className="text-sm text-ink-muted">No comments yet.</p>
            ) : null}
            {roots.map((root) => {
              const replies = repliesByParent.get(root.id) ?? [];
              return (
<div key={root.id} className="border-b border-line py-3">
                  <CommentAuthorLine author={root.author} />
                  <p className="mt-1 text-sm text-ink-soft">{root.body}</p>
                  {user?.id === root.author?.id ? (
                    <button
                      type="button"
                      className="mt-1 text-xs text-ink-muted hover:text-ink"
                      onClick={() => void removeComment(root)}
                    >
                      Delete
                    </button>
                  ) : null}
                  {canComment ? (
                    <div className="mt-2">
                      {replyingToId === root.id ? (
                        <div className="mt-2 space-y-2">
                          <textarea
                            value={replyBody}
                            maxLength={COMMENT_BODY_MAX_LENGTH}
                            onChange={(e) => setReplyBody(e.target.value)}
className="min-h-20 w-full rounded-xl border border-line bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg p-3 text-sm text-ink"
                            placeholder="Write a reply…"
                            autoFocus
                          />
                          <p className="text-xs text-neutral-500">
                            {replyBody.trim().length} / {COMMENT_BODY_MAX_LENGTH}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <Button
                              type="button"
                              size="sm"
                              loading={commentPosting}
                              disabled={commentPosting || !replyBody.trim()}
                              onClick={() => submitComment(root.id)}
                            >
                              {!commentPosting ? (
                                <MessageSquare className={iconSm} aria-hidden />
                              ) : null}
                              Post reply
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={commentPosting}
                              onClick={() => {
                                setReplyingToId(null);
                                setReplyBody("");
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="text-ink-muted hover:bg-primary hover:text-primary-foreground"
                          onClick={() => {
                            setReplyingToId(root.id);
                            setReplyBody("");
                          }}
                        >
                          Reply
                          {root.replyCount > 0 ? (
                            <span className="opacity-80"> ({root.replyCount})</span>
                          ) : null}
                        </Button>
                      )}
                    </div>
                  ) : null}
                  {replies.length > 0 ? (
                    <ul className="mt-3 space-y-3 border-l-2 border-line pl-4">
                      {replies.map((reply) => (
                        <li key={reply.id}>
                          <CommentAuthorLine author={reply.author} />
<p className="mt-1 text-sm text-ink-soft">{reply.body}</p>
                          {user?.id === reply.author?.id ? (
                            <button
                              type="button"
                              className="mt-1 text-xs text-ink-muted hover:text-ink"
                              onClick={() => void removeComment(reply)}
                            >
                              Delete
                            </button>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              );
            })}
          </div>
          {canComment ? (
            <div className="mt-4 space-y-2">
              <CommentBox
                value={commentBody}
onChange={setCommentBody}
                placeholder={isOwner ? "Reply or add a note for readers…" : "Add a comment"}
              />
              <Button
                type="button"
                loading={commentPosting}
                disabled={commentPosting || !commentBody.trim()}
                onClick={() => submitComment()}
              >
                {!commentPosting ? (
                  <MessageSquare className={iconSm} aria-hidden />
                ) : null}
                {isOwner ? "Post reply" : "Comment"}
              </Button>
            </div>
          ) : !user ? (
            <p className="mt-4 text-sm text-ink-muted">
              <Link href="/login" className="text-ink underline">
                Sign in
              </Link>{" "}
              to comment.
            </p>
          ) : null}
        </section>
      ) : null}
      <ReadingMode
        open={reading}
        title={article.title}
        subtitle={article.subtitle}
        slug={article.slug}
        wordCount={article.wordCount}
        domains={article.domains}
        content={article.content}
        author={article.author}
        series={article.series}
        showComments={isPublished}
        initialProgress={article.viewerProgress}
        onProgress={rememberProgress}
        onClose={() => closeReading(false)}
        onShowComments={() => closeReading(true)}
      />
    </m.article>
  );
}
