import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { CookieBanner } from "@/components/CookieBanner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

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
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={inter.variable}>
      <body className="antialiased">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-cream focus:px-4 focus:py-3 focus:text-black"
        >
          Aller au contenu
        </a>
        {children}
        <CookieBanner />
      </body>
    </html>
  );
}
