import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import { SITE_SHARE_IMAGE } from "@/lib/share-image";
import { siteOrigin } from "@/lib/site-origin";
import { AuthProvider } from "@/components/auth-provider";
import { AppProviders } from "@/components/providers/app-providers";
import { AppShell } from "@/components/app-shell";
import { MobileNavProvider } from "@/components/mobile-nav-provider";
import { SiteHeader } from "@/components/site-header";
import { cn } from "@/lib/utils";
import "./globals.css";

/** Trial: IBM Plex Sans — revert layout + globals `--font-sans` to drop. */
const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: "CivBlogs — Civil Engineering Writing",
  description: "Write, publish, and discover civil engineering articles.",
  icons: {
    icon: [{ url: SITE_SHARE_IMAGE, type: "image/jpeg" }],
    apple: [{ url: SITE_SHARE_IMAGE, type: "image/jpeg" }],
  },
  openGraph: {
    title: "CivBlogs — Civil Engineering Writing",
    description: "Write, publish, and discover civil engineering articles.",
    type: "website",
    images: [
      {
        url: SITE_SHARE_IMAGE,
        alt: "Workers on a construction site at sunset",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [SITE_SHARE_IMAGE],
  },
};

const themeBoot = `(function(){try{var k="civblogs-theme";var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.classList.toggle("dark",t==="dark");}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={ibmPlexSans.variable}
      data-palette="peach"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body className={cn(ibmPlexSans.className, "bg-bg text-ink antialiased")}>
        <AppProviders>
          <AuthProvider>
            <MobileNavProvider>
              <SiteHeader />
              <main className="min-h-[70vh]">
                <AppShell>{children}</AppShell>
              </main>
            </MobileNavProvider>
          </AuthProvider>
        </AppProviders>
      </body>
    </html>
  );
}
