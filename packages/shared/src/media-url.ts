import type { TipTapDoc } from "./schemas.js";
import { isSafeHref } from "./safe-url.js";

type JsonNode = {
  type?: string;
  attrs?: Record<string, unknown>;
  content?: JsonNode[];
};

/** HTTPS Cloudinary delivery URL for this account's cloud name. */
export function isCloudinaryDeliveryUrl(src: string, cloudName: string): boolean {
  const name = cloudName.trim();
  if (!name || !isSafeHref(src)) return false;

  let url: URL;
  try {
    url = new URL(src.trim());
  } catch {
    return false;
  }

  if (url.protocol !== "https:" || url.hostname !== "res.cloudinary.com") {
    return false;
  }

  const segments = url.pathname.split("/").filter(Boolean);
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
