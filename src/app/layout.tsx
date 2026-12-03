import type { Metadata, Viewport } from "next";
import { SITE } from "@/data/site";
import { fontVariables } from "@/lib/fonts";
import { Providers } from "@/components/layout/Providers";
import "./globals.css";

const title = "Terminal 40 — All cravings. One destination.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: title,
    template: "%s — Terminal 40",
  },
  description: SITE.description,
  applicationName: "Terminal 40",
  keywords: ["food destination", "food hall", "restaurant directory", "commercial leasing", "Navapura", "Terminal 40"],
  category: "food",
  creator: "Terminal 40 concept studio",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Terminal 40",
    title,
    description: SITE.description,
    url: "/",
    locale: "en_IN",
    images: [{ url: "/og?v=home", width: 1200, height: 630, alt: "Terminal 40 — All cravings. One destination." }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: SITE.description,
    images: ["/og?v=home"],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/favicon.ico", sizes: "any" }],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.webmanifest",
  other: { "msapplication-TileColor": "#111111" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
    { media: "(prefers-color-scheme: light)", color: "#111111" },
  ],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Terminal 40",
  url: SITE.url,
  description: SITE.description,
  inLanguage: "en-IN",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <Providers>{children}</Providers>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
      </body>
    </html>
  );
}
