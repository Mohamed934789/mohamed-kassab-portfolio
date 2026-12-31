import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { profile } from "@/data/profile";
import { siteOrigin } from '@/config/site';
import "./globals.css";
const display = localFont({ src: '../../public/fonts/anton.woff2', variable: '--font-display', weight: '400', display: 'swap' });
const text = localFont({ src: '../../public/fonts/manrope.woff2', variable: '--font-text', weight: '200 800', display: 'swap' });
const hand = localFont({ src: '../../public/fonts/caveat.woff2', variable: '--font-hand', weight: '400 700', display: 'swap' });
// Hide [data-build] layers before first paint, but only while the agents are able to reveal them.
const boot = `document.documentElement.classList.add('js');setTimeout(function(){if(!window.__stage)document.documentElement.classList.remove('js')},6000)`;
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
export const viewport: Viewport = { themeColor: "#0b0b0e", colorScheme: "dark" };
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${display.variable} ${text.variable} ${hand.variable}`}>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        {children}
      </body>
    </html>
  );
}
