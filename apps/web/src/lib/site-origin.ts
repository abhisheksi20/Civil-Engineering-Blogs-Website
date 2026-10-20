/** Public site origin for canonical links and the sitemap. */
export function siteOrigin(): string {
  const configured = process.env.WEB_PUBLIC_ORIGIN?.trim();
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      /* fall through */
    }
  }
  return "http://localhost:3000";
}
