import { describe, expect, it } from "vitest";
import { trendingScore } from "./feed.js";

describe("trendingScore", () => {
  it("weights comments above likes and likes above views", () => {
    expect(trendingScore({ likeCount: 1, commentCount: 0, viewCount: 0 })).toBe(3);
    expect(trendingScore({ likeCount: 0, commentCount: 1, viewCount: 0 })).toBe(5);
    expect(trendingScore({ likeCount: 0, commentCount: 0, viewCount: 1 })).toBe(1);
  });

  it("is zero when nothing has happened", () => {
    expect(trendingScore({ likeCount: 0, commentCount: 0, viewCount: 0 })).toBe(0);
  });
});
