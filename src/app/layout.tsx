import type { Metadata } from "next";
import localFont from "next/font/local";
import { profile } from "@/data/profile";
import { siteOrigin } from '@/config/site';
import "./globals.css";
import "./refinements.css";
const display = localFont({ src: '../../public/fonts/space-grotesk.ttf', variable: '--font-display', display: 'swap' });
const editorial = localFont({ src: '../../public/fonts/instrument-serif-italic.ttf', variable: '--font-editorial', weight: '400', style: 'italic', display: 'swap' });
const origin = siteOrigin;
export const metadata: Metadata = {
  title: profile.seo.title,
  description: profile.seo.description,
  ...(origin
    ? { metadataBase: new URL(origin), alternates: { canonical: "/" } }
    : {}),
  openGraph: {
    title: profile.seo.title,
    description: profile.seo.description,
    type: "website",
    locale: "en_US",
    ...(origin ? { url: origin } : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: profile.seo.title,
    description: profile.seo.description,
  },
  robots: { index: true, follow: true },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${editorial.variable}`}>{children}</body>
    </html>
  );
}
