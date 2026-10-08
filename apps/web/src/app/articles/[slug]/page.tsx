"use client";

import type { TipTapDoc } from "@civblogs/shared";
import Link from "next/link";
import {
  Bookmark,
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
import { useEffect, useMemo, useState } from "react";
import { TipTapRenderer } from "@/components/article-editor";
import { ArticlePageSkeleton } from "@/components/skeletons/article-page-skeleton";
import { Button } from "@/components/ui/button";
import { AlertBanner } from "@/components/ui/alert-banner";
import { ApiError, apiFetch } from "@/lib/api";
import { fadeUp, motionEase } from "@/lib/motion-presets";
import { notifyFromError, notifySuccess } from "@/lib/notify";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

type Article = {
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
  "bg-neutral-900 text-white hover:bg-neutral-800 hover:text-white",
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
  author?: { displayName: string; slug: string };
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

function CommentAuthorLine({ author }: { author?: Comment["author"] }) {
  return (
    <p className="text-sm font-medium text-neutral-900">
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

export default function ArticlePage() {
  const params = useParams<{ slug: string }>();
  const user = useAuthStore((s) => s.user);
  const [article, setArticle] = useState<Article | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentBody, setCommentBody] = useState("");
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [commentsError, setCommentsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [following, setFollowing] = useState(false);
  const [engagingAction, setEngagingAction] = useState<
    null | "like" | "bookmark" | "follow"
  >(null);
  const [commentPosting, setCommentPosting] = useState(false);

  useEffect(() => {
    if (!params.slug) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const data = await apiFetch<{ article: Article }>(
          `/api/articles/by-slug/${params.slug}`,
        );
        if (cancelled) return;
        setArticle(data.article);
        setLiked(Boolean(data.article.viewerHasLiked));
        setSaved(Boolean(data.article.viewerHasBookmarked));
        setFollowing(Boolean(data.article.viewerFollowsAuthor));
        setCommentsError(null);

        if (data.article.status !== "published") {
          setComments([]);
          return;
        }

        try {
          const c = await apiFetch<{ comments: Comment[] }>(
            `/api/articles/${data.article.id}/comments`,
          );
          if (!cancelled) setComments(c.comments);
        } catch (err) {
          if (!cancelled) {
            setComments([]);
            setCommentsError(
              err instanceof ApiError ? err.message : "Could not load comments",
            );
          }
        }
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
  }, [params.slug]);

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
    setCommentPosting(true);
    try {
      const data = await apiFetch<{ comment: Comment }>(
        `/api/articles/${article.id}/comments`,
        {
          method: "POST",
          body: JSON.stringify({
            body: text,
            ...(parentId ? { parentId } : {}),
          }),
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
          <Link href="/" className="text-neutral-900 underline">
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

  return (
    <m.article
      initial={fadeUp.initial}
      animate={fadeUp.animate}
      transition={{ duration: 0.25, ease: motionEase }}
    >
      <p className="text-xs uppercase tracking-wide text-neutral-500">
        {article.contentType.replace("_", " ")} · {article.status}
      </p>
      <h1 className="mt-2 font-serif text-4xl leading-tight text-neutral-900">{article.title}</h1>
      {article.subtitle ? (
        <p className="mt-3 text-xl text-neutral-500">{article.subtitle}</p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-neutral-500">
        {article.author ? (
          <Link href={`/u/${article.author.slug}`} className="font-medium text-neutral-900 hover:underline">
            {article.author.displayName}
          </Link>
        ) : null}
        <span className="inline-flex items-center gap-1">
          <FileText className={iconSm} aria-hidden />
          {article.wordCount} words
        </span>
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
        <p className="mt-4 text-sm text-neutral-600">
          You are viewing your draft. Edit it from{" "}
          <Link href={`/u/${user.slug}`} className="text-neutral-900 underline">
            your profile
          </Link>
          .
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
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
            className="inline-flex items-center gap-1.5 text-sm text-neutral-900 underline"
          >
            <LogIn className={iconSm} aria-hidden />
            Sign in to engage
          </Link>
        ) : null}
      </div>

      <div className="mt-8">
        <TipTapRenderer content={article.content} />
      </div>

      {isPublished ? (
        <section className="mt-12 border-t border-neutral-200 pt-6">
          <h2 className="font-serif text-2xl text-neutral-900">Comments</h2>
          {commentsError ? (
            <AlertBanner
              className="mt-4"
              message={commentsError}
              variant="warning"
              title="Comments couldn’t load"
            />
          ) : null}
          <div className="mt-4 space-y-4">
            {comments.length === 0 && !commentsError ? (
              <p className="text-sm text-neutral-500">No comments yet.</p>
            ) : null}
            {roots.map((root) => {
              const replies = repliesByParent.get(root.id) ?? [];
              return (
                <div key={root.id} className="border-b border-neutral-200 py-3">
                  <CommentAuthorLine author={root.author} />
                  <p className="mt-1 text-sm text-neutral-700">{root.body}</p>
                  {canComment ? (
                    <div className="mt-2">
                      {replyingToId === root.id ? (
                        <div className="mt-2 space-y-2">
                          <textarea
                            value={replyBody}
                            onChange={(e) => setReplyBody(e.target.value)}
                            className="min-h-20 w-full rounded-md border border-neutral-200 bg-white p-3 text-sm"
                            placeholder="Write a reply…"
                            autoFocus
                          />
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
                          className="text-neutral-600 hover:bg-neutral-900 hover:text-white"
                          onClick={() => {
                            setReplyingToId(root.id);
                            setReplyBody("");
                          }}
                        >
                          Reply
                          {root.replyCount > 0 ? (
                            <span className="text-neutral-500"> ({root.replyCount})</span>
                          ) : null}
                        </Button>
                      )}
                    </div>
                  ) : null}
                  {replies.length > 0 ? (
                    <ul className="mt-3 space-y-3 border-l-2 border-neutral-100 pl-4">
                      {replies.map((reply) => (
                        <li key={reply.id}>
                          <CommentAuthorLine author={reply.author} />
                          <p className="mt-1 text-sm text-neutral-700">{reply.body}</p>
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
              <textarea
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                className="min-h-24 w-full rounded-md border border-neutral-200 bg-white p-3"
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
            <p className="mt-4 text-sm text-neutral-500">
              <Link href="/login" className="text-neutral-900 underline">
                Sign in
              </Link>{" "}
              to comment.
            </p>
          ) : null}
        </section>
      ) : null}
    </m.article>
  );
}
