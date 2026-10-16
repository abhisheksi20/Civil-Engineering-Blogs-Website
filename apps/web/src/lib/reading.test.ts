import { describe, expect, it } from "vitest";
import {
  articleHeadings,
  canResume,
  headingDomId,
  readingLeftLabel,
  readingMinutes,
  readingTimeLabel,
} from "./reading";

describe("reading time", () => {
  it("returns nothing for an empty story", () => {
    expect(readingMinutes(0)).toBe(0);
    expect(readingTimeLabel(0)).toBeNull();
  });

  it("rounds to at least one minute", () => {
    expect(readingMinutes(40)).toBe(1);
    expect(readingTimeLabel(400)).toBe("2 min read");
  });

  it("shows time left from scroll progress", () => {
    expect(readingLeftLabel(800, 0)).toBe("4 min read");
    expect(readingLeftLabel(800, 0.5)).toBe("2 min left");
    expect(readingLeftLabel(800, 1)).toBe("Done");
  });
});

describe("resume", () => {
  it("resumes only a story that is partly read", () => {
    expect(canResume(0)).toBe(false);
    expect(canResume(0.4)).toBe(true);
    expect(canResume(0.99)).toBe(false);
    expect(canResume(null)).toBe(false);
  });
});

describe("article headings", () => {
  it("keeps h2 and h3 in order and skips other blocks", () => {
    const headings = articleHeadings({
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Load cases" }] },
        { type: "paragraph", content: [{ type: "text", text: "Intro" }] },
        { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "Dead load" }] },
        { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Skip" }] },
      ],
    });
    expect(headings.map((h) => h.text)).toEqual(["Load cases", "Dead load"]);
    expect(headings.map((h) => h.level)).toEqual([2, 3]);
    expect(headings[0]?.id).toBe("load-cases");
  });

  it("gives a repeated heading its own id", () => {
    const used = new Set<string>();
    expect(headingDomId("Beam", 0, used)).toBe("beam");
    expect(headingDomId("Beam", 2, used)).toBe("beam-2");
  });
});
