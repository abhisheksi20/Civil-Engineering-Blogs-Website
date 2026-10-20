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

export function isAllowedSocialUrl(key: SocialLinkKey, value: string): boolean {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  if (url.username || url.password) return false;
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  const bare = host.startsWith("www.") ? host.slice(4) : host;
  return SOCIAL_HOSTS[key].some((allowed) => bare === allowed || bare.endsWith(`.${allowed}`));
}
