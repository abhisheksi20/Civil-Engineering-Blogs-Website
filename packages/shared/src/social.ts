/** Optional profile addresses. Empty string means the person cleared that link. */
export const SOCIAL_LINK_KEYS = ["linkedin", "facebook", "x", "instagram", "youtube"] as const;

export type SocialLinkKey = (typeof SOCIAL_LINK_KEYS)[number];

export const SOCIAL_URL_MAX_LENGTH = 300;

export const SOCIAL_LINK_LABELS: Record<SocialLinkKey, string> = {
  linkedin: "LinkedIn",
  facebook: "Facebook",
  x: "X",
  instagram: "Instagram",
  youtube: "YouTube",
};

const SOCIAL_HOSTS: Record<SocialLinkKey, readonly string[]> = {
  linkedin: ["linkedin.com"],
  facebook: ["facebook.com"],
  x: ["x.com", "twitter.com"],
  instagram: ["instagram.com"],
  youtube: ["youtube.com", "youtu.be"],
};

/** Host from an https address. Shared code uses the ES2022 lib, which has no URL type. */
function socialHost(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || /[\s\\]/.test(trimmed)) return null;

  const match = /^https:\/\/([^/?#]+)(?:[/?#]|$)/i.exec(trimmed);
  const authority = match?.[1];
  if (!authority || authority.includes("@") || authority.startsWith("[")) return null;

  let host = authority;
  const colon = host.lastIndexOf(":");
  if (colon !== -1) {
    const port = host.slice(colon + 1);
    if (!/^\d{1,5}$/.test(port)) return null;
    host = host.slice(0, colon);
  }
  if (!host) return null;

  const bare = host.toLowerCase().replace(/\.$/, "");
  return bare.startsWith("www.") ? bare.slice(4) : bare;
}

export function isAllowedSocialUrl(key: SocialLinkKey, value: string): boolean {
  const bare = socialHost(value);
  if (!bare) return false;
  return SOCIAL_HOSTS[key].some((allowed) => bare === allowed || bare.endsWith(`.${allowed}`));
}
