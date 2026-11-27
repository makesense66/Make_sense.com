import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url.mjs";
import { SITE_TITLE, SITE_DESCRIPTION } from "@/lib/metadata";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Keep Caveat local: Google can return font URLs that this Turbopack version cannot parse.
const caveat = localFont({
  src: "./fonts/caveat-variable.woff2",
  weight: "400 500",
  display: "swap",
  variable: "--font-caveat",
  preload: false,
})

const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: SITE_TITLE, template: "%s | 有道狸" },
  description: SITE_DESCRIPTION,
  applicationName: "有道狸",
  robots: siteUrl ? { index: true, follow: true } : { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col pb-20 md:pb-0">
        <ThemeProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
