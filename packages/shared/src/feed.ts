/** Home feed window for Latest and Trending. All has no cutoff. */
export const FEED_WINDOW_DAYS = 7;

/** Applied when the feed is read. Not stored on the article. */
export const TRENDING_LIKE_WEIGHT = 3;
export const TRENDING_COMMENT_WEIGHT = 5;
export const TRENDING_VIEW_WEIGHT = 1;

export function trendingScore(counts: {
  likeCount: number;
  commentCount: number;
  viewCount: number;
}): number {
  return (
    counts.likeCount * TRENDING_LIKE_WEIGHT +
    counts.commentCount * TRENDING_COMMENT_WEIGHT +
    counts.viewCount * TRENDING_VIEW_WEIGHT
  );
}
