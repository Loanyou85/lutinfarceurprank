import type { Metadata, Viewport } from "next";
import { Fraunces, DM_Sans } from "next/font/google";
import { CookieBanner } from "@/components/CookieBanner";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--font-fraunces",
  display: "swap",
});
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Lutin Farceur Prank — Cette nuit, votre lutin a été filmé",
    template: "%s · Lutin Farceur Prank",
  },
  description:
    "Prenez votre salon en photo, choisissez la bêtise de votre lutin : on vous livre la vidéo de la caméra de surveillance pour le réveil des enfants.",
  openGraph: {
    title: "Cette nuit, votre lutin a été filmé 🎄",
    description: "La vidéo de caméra de surveillance de votre lutin farceur, prête pour le petit-déjeuner.",
    locale: "fr_FR",
    type: "website",
  },
  applicationName: "Lutin Farceur Prank",
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0F1B33",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body className="antialiased">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-4 focus:py-3 focus:text-night"
        >
          Aller au contenu
        </a>
        {children}
        <CookieBanner />
      </body>
    </html>
  );
}
