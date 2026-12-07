import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Users } from "lucide-react";
import { getRoomBySlug, getSettings } from "@/lib/data";
import { getPublicClient } from "@/lib/supabase/public";
import { formatFCFA } from "@/lib/utils-hotel";
import { AvailabilityCalendar } from "@/components/availability-calendar";
import { DemoBadge, Photo } from "@/components/photo";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;
type SP = Promise<{ arrivee?: string; depart?: string; personnes?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const room = await getRoomBySlug(slug);
  if (!room) return { title: "Chambre introuvable", robots: { index: false } };
  const description = (room.description ?? `${room.name} au Select Hôtel Toukra, N'Djamena.`).slice(0, 160);
  const image = room.images[0]?.url;
  return {
    title: room.name,
    description,
    alternates: { canonical: `/chambres/${room.slug}` },
    openGraph: { title: room.name, description, type: "website", ...(image ? { images: [{ url: image }] } : {}) },
  };
}

export default async function RoomPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { slug } = await params;
  const sp = await searchParams;
  const [room, settings] = await Promise.all([getRoomBySlug(slug), getSettings()]);
  if (!room) notFound();

  // Date du jour à N'Djamena (UTC+1)
  const today = new Date(Date.now() + 3_600_000).toISOString().slice(0, 10);
  const end = new Date(Date.now() + 3_600_000 + 62 * 86_400_000).toISOString().slice(0, 10);

  const db = getPublicClient();
  let fullDates: string[] = [];
  if (db) {
    const { data } = await db.rpc("get_unavailable_dates", { p_room_id: room.id, p_from: today, p_to: end });
    fullDates = (data ?? []) as string[];
  }

  const query = [sp.arrivee && `arrivee=${sp.arrivee}`, sp.depart && `depart=${sp.depart}`, sp.personnes && `personnes=${sp.personnes}`]
    .filter(Boolean)
    .join("&");

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <nav className="mb-6 text-sm text-ink/60" aria-label="Fil d'Ariane">
        <Link href="/chambres" className="hover:text-royal">Nos chambres</Link> / <span className="text-navy">{room.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
            <Photo src={room.images[0]?.url} alt={room.images[0]?.alt ?? room.name} sizes="(min-width: 1024px) 60vw, 100vw" priority />
            {room.is_demo && <DemoBadge className="absolute left-3 top-3" />}
          </div>
          {room.images.length > 1 && (
            <ul className="mt-3 grid grid-cols-3 gap-3">
              {room.images.slice(1).map((img) => (
                <li key={img.url} className="relative aspect-[4/3] overflow-hidden rounded-xl">
                  <Photo src={img.url} alt={img.alt ?? room.name} sizes="20vw" />
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="lg:col-span-2">
          <h1 className="font-display text-4xl text-navy">{room.name}</h1>
          <p className="mt-3 text-3xl font-semibold text-navy">{formatFCFA(room.price_per_night)} <span className="text-base font-normal text-ink/60">/ nuit</span></p>
          {room.description && <p className="mt-4 leading-relaxed text-ink/80">{room.description}</p>}
          <p className="mt-4 flex items-center gap-2 text-sm"><Users size={16} className="text-royal" /> Jusqu&apos;à {room.capacity} personne{room.capacity > 1 ? "s" : ""}</p>
          {room.amenities.length > 0 && (
            <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {room.amenities.map((a) => (
                <li key={a} className="flex items-center gap-2"><Check size={14} className="text-royal" /> {a}</li>
              ))}
            </ul>
          )}
          <Link href={`/reservation?chambre=${room.slug}${query ? `&${query}` : ""}`} className="mt-8 block rounded-full bg-royal px-6 py-3.5 text-center font-semibold text-white transition hover:brightness-110">
            Réserver cette chambre
          </Link>
          <p className="mt-3 text-center text-xs text-ink/60">Demande gratuite : l&apos;hôtel confirme ensuite la disponibilité.</p>
        </aside>
      </div>

      <section className="mt-14 rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-5 font-display text-2xl text-navy">Calendrier de disponibilité</h2>
        <AvailabilityCalendar fullDates={fullDates} today={today} />
      </section>

      <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-3 font-display text-2xl text-navy">Conditions de réservation</h2>
        {settings.booking_conditions ? (
          <p className="whitespace-pre-line text-ink/80">{settings.booking_conditions}</p>
        ) : (
          <p className="text-ink/70">Les conditions de réservation seront communiquées par l&apos;hôtel lors de la confirmation de votre demande.</p>
        )}
        {(settings.check_in_time || settings.check_out_time) && (
          <p className="mt-3 text-sm text-ink/70">
            {settings.check_in_time && <>Arrivée : {settings.check_in_time}. </>}
            {settings.check_out_time && <>Départ : {settings.check_out_time}.</>}
          </p>
        )}
      </section>
    </div>
  );
}
