import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { getRooms, getSettings } from "@/lib/data";
import { JsonLd } from "@/components/json-ld";
import { SiteChrome } from "@/components/site-chrome";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://selecthotel.vercel.app";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const description = `${s.hotel_name} à N'Djamena (Toukra) : chambres, restaurant, bar, jardin, night-club et espaces événements. Réservez en ligne.`;
  return {
    metadataBase: new URL(siteUrl),
    title: { default: `${s.hotel_name} | Hôtel à N'Djamena`, template: `%s | ${s.hotel_name}` },
    description,
    keywords: ["hôtel N'Djamena", "hôtel Toukra", "réservation hôtel Tchad", "chambre VIP N'Djamena", "restaurant N'Djamena", "night-club N'Djamena", "salle de réunion N'Djamena"],
    alternates: { canonical: "/" },
    openGraph: { title: s.hotel_name, description, siteName: s.hotel_name, locale: "fr_FR", type: "website", url: "/" },
    twitter: { card: "summary_large_image", title: s.hotel_name, description },
  };
}

export const viewport: Viewport = {
  themeColor: "#2a2118",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, rooms] = await Promise.all([getSettings(), getRooms()]);
  return (
    <html lang="fr" className={`${playfair.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-sand font-body text-ink antialiased">
        <JsonLd settings={settings} rooms={rooms} siteUrl={siteUrl} />
        <SiteChrome header={<Header hotelName={settings.hotel_name} address={settings.address} phone={settings.phone} email={settings.email} mapsUrl={settings.maps_url} />} footer={<Footer settings={settings} />}>
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
