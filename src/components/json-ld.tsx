import type { HotelSettings, Room } from "@/lib/types";

/** Données structurées (schema.org/Hotel) pour Google : nom, adresse, téléphone, prix, photos. */
export function JsonLd({ settings: s, rooms, siteUrl }: { settings: HotelSettings; rooms: Room[]; siteUrl: string }) {
  const prices = rooms.map((r) => r.price_per_night).filter((p) => p > 0);
  const photos = rooms.flatMap((r) => r.images.map((i) => i.url)).slice(0, 6);
  const data = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: s.hotel_name,
    url: siteUrl,
    ...(s.slogan ? { slogan: s.slogan } : {}),
    ...(s.about_text ? { description: s.about_text.slice(0, 300) } : {}),
    ...(s.phone ? { telephone: s.phone } : {}),
    ...(s.email ? { email: s.email } : {}),
    ...(photos.length ? { image: photos } : {}),
    ...(s.maps_url ? { hasMap: s.maps_url } : {}),
    ...(s.check_in_time ? { checkinTime: s.check_in_time } : {}),
    ...(s.check_out_time ? { checkoutTime: s.check_out_time } : {}),
    ...(prices.length ? { priceRange: `${Math.min(...prices)}-${Math.max(...prices)} XAF` } : {}),
    address: { "@type": "PostalAddress", ...(s.address ? { streetAddress: s.address } : {}), addressLocality: "N'Djamena", addressCountry: "TD" },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
