import type { TipTapDoc } from "./schemas.js";
import { isSafeHref } from "./safe-url.js";

type JsonNode = {
  type?: string;
  attrs?: Record<string, unknown>;
  content?: JsonNode[];
};

const CLOUDINARY_HOST_PREFIX = "https://res.cloudinary.com/";

/** HTTPS Cloudinary delivery URL for this account's cloud name (no DOM `URL` — ES2022 lib only). */
export function isCloudinaryDeliveryUrl(src: string, cloudName: string): boolean {
  const name = cloudName.trim();
  const trimmed = src.trim();
  if (!name || !isSafeHref(trimmed)) return false;
  if (!trimmed.toLowerCase().startsWith(CLOUDINARY_HOST_PREFIX)) return false;

  const pathAndQuery = trimmed.slice(CLOUDINARY_HOST_PREFIX.length);
  const pathOnly = pathAndQuery.split("?")[0]?.split("#")[0] ?? "";
  const segments = pathOnly.split("/").filter(Boolean);

  return (
    segments.length >= 4 &&
    segments[0] === name &&
    segments[1] === "image" &&
    segments[2] === "upload"
  );
}

function walkImageSrcs(node: unknown, out: string[]) {
  if (!node || typeof node !== "object") return;
  const n = node as JsonNode;
  if (n.type === "image" && n.attrs?.src) {
    const src = String(n.attrs.src).trim();
    if (src) out.push(src);
  }
  if (Array.isArray(n.content)) {
    n.content.forEach((child) => walkImageSrcs(child, out));
  }
}

/** Image `src` values in TipTap JSON that fail the Cloudinary allowlist. */
export function findInvalidArticleImageUrls(doc: TipTapDoc, cloudName: string): string[] {
  const name = cloudName.trim();
  if (!name) return [];

  const srcs: string[] = [];
  walkImageSrcs(doc, srcs);

  return srcs.filter((src) => !isCloudinaryDeliveryUrl(src, name));
}
