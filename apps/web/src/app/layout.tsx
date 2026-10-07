import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import { AuthProvider } from "@/components/auth-provider";
import { AppProviders } from "@/components/providers/app-providers";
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
  title: "CivBlogs — Civil Engineering Writing",
  description: "Write, publish, and discover civil engineering articles.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={ibmPlexSans.variable}>
      <body className={cn(ibmPlexSans.className, "bg-white text-neutral-900 antialiased")}>
        <AppProviders>
          <AuthProvider>
            <SiteHeader />
            <main className={cn("mx-auto min-h-[70vh] max-w-3xl px-4 py-8")}>{children}</main>
          </AuthProvider>
        </AppProviders>
      </body>
    </html>
  );
}
