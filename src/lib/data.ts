import { cache } from "react";
import { getPublicClient } from "@/lib/supabase/public";
import type { GalleryImage, HotelSettings, Room, Service } from "@/lib/types";

/** Valeurs de secours : uniquement les informations fournies par l'hôtel. */
const FALLBACK_SETTINGS: HotelSettings = {
  hotel_name: "Select Hôtel Toukra",
  slogan: "L'hôtel du désir au cœur de l'oasis",
  address: "Quartier Toukra, devant l'université, N'Djamena, Tchad",
  phone: "+235 68 48 96 16",
  whatsapp: null,
  email: null,
  logo: null,
  maps_url: null,
  about_text: null,
  booking_conditions: null,
  check_in_time: null,
  check_out_time: null,
};

export const getSettings = cache(async (): Promise<HotelSettings> => {
  const db = getPublicClient();
  if (!db) return FALLBACK_SETTINGS;
  const { data } = await db.from("hotel_settings").select("*").eq("id", 1).maybeSingle();
  return data ? { ...FALLBACK_SETTINGS, ...data } : FALLBACK_SETTINGS;
});

export const getRooms = cache(async (): Promise<Room[]> => {
  const db = getPublicClient();
  if (!db) return [];
  const { data } = await db.from("rooms").select("*").eq("status", "active").order("price_per_night");
  return (data ?? []) as Room[];
});

export const getRoomBySlug = cache(async (slug: string): Promise<Room | null> => {
  const db = getPublicClient();
  if (!db) return null;
  const { data } = await db.from("rooms").select("*").eq("slug", slug).eq("status", "active").maybeSingle();
  return (data as Room | null) ?? null;
});

export const getServices = cache(async (): Promise<Service[]> => {
  const db = getPublicClient();
  if (!db) return [];
  const { data } = await db.from("services").select("*").eq("status", "active").order("sort_order");
  return (data ?? []) as Service[];
});

export const getGallery = cache(async (): Promise<GalleryImage[]> => {
  const db = getPublicClient();
  if (!db) return [];
  const { data } = await db.from("gallery_images").select("*").order("sort_order");
  return (data ?? []) as GalleryImage[];
});

/** Chambres libres sur la période : retourne roomId -> nombre de chambres restantes. */
export async function getAvailability(arrivee: string, depart: string, guests: number): Promise<Map<string, number>> {
  const db = getPublicClient();
  const map = new Map<string, number>();
  if (!db) return map;
  const { data } = await db.rpc("get_available_rooms", {
    p_check_in: arrivee,
    p_check_out: depart,
    p_guests: guests,
  });
  for (const row of (data ?? []) as { room_id: string; remaining: number }[]) {
    map.set(row.room_id, row.remaining);
  }
  return map;
}
