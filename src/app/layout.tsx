import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { getSettings } from "@/lib/data";
import { SiteChrome } from "@/components/site-chrome";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const description = `${s.hotel_name} à N'Djamena (Toukra) : chambres, restaurant, bar, jardin, night-club et espaces événements. Réservez en ligne.`;
  return {
    metadataBase: new URL(siteUrl),
    title: { default: `${s.hotel_name} | Hôtel à N'Djamena`, template: `%s | ${s.hotel_name}` },
    description,
    openGraph: {
      title: s.hotel_name,
      description,
      images: ["/images/facade-nuit-1.jpg"],
      locale: "fr_FR",
      type: "website",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0b1f4b",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <html lang="fr" className={`${playfair.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-sand font-body text-ink antialiased">
        <SiteChrome header={<Header hotelName={settings.hotel_name} />} footer={<Footer settings={settings} />}>
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
