import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { getSiteSettings } from "@/lib/queries";
import NextTopLoader from "nextjs-toploader";
import "./globals.css";

const ui = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const serifItalic = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-serif-italic",
  style: "italic",
  weight: ["400"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings();
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${s.brandName} — Digital Resources for Creators`,
      template: `%s | ${s.brandName}`,
    },
    description: s.tagline || "Explore practical digital resources with secure checkout and email delivery.",
    applicationName: s.brandName,
    icons: s.faviconUrl ? { icon: s.faviconUrl } : undefined,
    openGraph: {
      type: "website",
      siteName: s.brandName,
      title: `${s.brandName} — Digital Resources for Creators`,
      description: s.tagline,
      url: siteUrl,
      images: s.ogImageUrl ? [{ url: s.ogImageUrl, width: 1200, height: 630 }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: s.brandName,
      description: s.tagline,
      images: s.ogImageUrl ? [s.ogImageUrl] : undefined,
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${ui.variable} ${serifItalic.variable}`}>
      <body className="bg-canvas font-sans text-ink antialiased">
        <NextTopLoader color="#18181b" height={2} showSpinner={false} crawlSpeed={150} speed={200} shadow={false} />
        {children}
      </body>
    </html>
  );
}
