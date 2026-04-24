import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const serif = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Vagaza Hospitality — Luxury Villas & Chalets in Egypt",
    template: "%s · Vagaza Hospitality",
  },
  description:
    "Curated villas and chalets in Egypt's finest coastal destinations — North Coast, Ain Sokhna and beyond. Book direct with Vagaza Hospitality.",
  keywords: [
    "Vagaza",
    "North Coast villas",
    "Ain Sokhna chalets",
    "Marassi rentals",
    "Hacienda Bay",
    "Egypt luxury rentals",
  ],
  openGraph: {
    title: "Vagaza Hospitality",
    description: "Luxury villas and chalets across Egypt's coastline.",
    siteName: "Vagaza Hospitality",
    type: "website",
    images: ["/logo.svg"],
  },
  icons: {
    icon: "/logo-mark.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
