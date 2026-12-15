import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import {
  Alex_Brush,
  Anybody,
  Cormorant_Garamond,
  DM_Sans,
  Homemade_Apple,
} from "next/font/google";
import { Footer } from "@/app/components/layout/Footer";
import { Navbar } from "@/app/components/layout/Navbar";
import { siteConfig } from "@/app/content/site";
import { getSiteUrl } from "@/app/lib/site-url";
import "./globals.css";

const alexBrush = Alex_Brush({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const homemadeApple = Homemade_Apple({
  variable: "--font-carrd-script",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const anybody = Anybody({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const BASE_URL = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: "curedbypat",
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_PH",
    url: "/",
    siteName: siteConfig.name,
    title: "curedbypat",
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "curedbypat",
    description: siteConfig.description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${alexBrush.variable} ${homemadeApple.variable} ${anybody.variable} ${cormorantGaramond.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body
        id="top"
        className="bg-bg text-ink flex min-h-full flex-col font-sans"
      >
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
