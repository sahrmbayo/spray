import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { AnalyticsPlaceholder } from "@/components/analytics-placeholder";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Shop",
    template: "%s",
  },
  description: "Shop showcase. Order on WhatsApp.",
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${fraunces.variable} h-full`}>
      <body className="min-h-full bg-paper font-sans text-ink antialiased">
        {children}
        <AnalyticsPlaceholder />
      </body>
    </html>
  );
}
