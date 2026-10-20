import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/site-origin";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/write", "/login", "/register", "/bookmarks", "/feedback", "/api"],
    },
    sitemap: `${siteOrigin()}/sitemap.xml`,
  };
}
