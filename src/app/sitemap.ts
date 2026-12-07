import type { MetadataRoute } from "next";
import { getRooms } from "@/lib/data";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://selecthotel.vercel.app";
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const fixed = ["", "/chambres", "/services", "/galerie", "/contact", "/conditions", "/reservation"].map((p) => ({
    url: `${siteUrl}${p}`,
    lastModified: now,
    changeFrequency: p === "" || p === "/chambres" ? ("weekly" as const) : ("monthly" as const),
    priority: p === "" ? 1 : p === "/chambres" || p === "/reservation" ? 0.9 : 0.6,
  }));
  const rooms = (await getRooms()).map((r) => ({ url: `${siteUrl}/chambres/${r.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 }));
  return [...fixed, ...rooms];
}
