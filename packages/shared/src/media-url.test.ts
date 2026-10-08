import { describe, expect, it } from "vitest";
import { findInvalidArticleImageUrls, isCloudinaryDeliveryUrl } from "./media-url.js";

describe("isCloudinaryDeliveryUrl", () => {
  const cloud = "demo";

  it("accepts valid delivery URL", () => {
    expect(
      isCloudinaryDeliveryUrl(
        "https://res.cloudinary.com/demo/image/upload/v123/sample.jpg",
        cloud,
      ),
    ).toBe(true);
  });

  it("rejects wrong cloud name", () => {
    expect(
      isCloudinaryDeliveryUrl(
        "https://res.cloudinary.com/other/image/upload/v123/sample.jpg",
        cloud,
      ),
    ).toBe(false);
  });

  it("rejects non-cloudinary host", () => {
    expect(isCloudinaryDeliveryUrl("https://example.com/photo.jpg", cloud)).toBe(false);
  });
});

describe("findInvalidArticleImageUrls", () => {
  it("returns invalid src in doc", () => {
    const doc = {
      type: "doc" as const,
      content: [
        {
          type: "image",
          attrs: { src: "https://evil.com/x.jpg" },
        },
      ],
    };
    expect(findInvalidArticleImageUrls(doc, "demo")).toEqual(["https://evil.com/x.jpg"]);
  });
});
