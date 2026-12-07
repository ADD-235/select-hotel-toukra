import type { Metadata } from "next";
import Link from "next/link";
import { getAvailability, getRooms } from "@/lib/data";
import { nightsBetween, parseStay } from "@/lib/utils-hotel";
import { RoomCard } from "@/components/room-card";
import { SectionTitle } from "@/components/photo";
import { QuickSearch } from "@/components/quick-search";

export const metadata: Metadata = {
  title: "Nos chambres",
  description: "Chambres simples et VIP au Select Hôtel Toukra, N'Djamena : tarifs en FCFA, disponibilités et réservation en ligne.",
  alternates: { canonical: "/chambres" },
};
export const dynamic = "force-dynamic";

type SP = { arrivee?: string; depart?: string; personnes?: string; tri?: string };

export default async function ChambresPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const stay = parseStay(sp.arrivee, sp.depart, sp.personnes);
  const [rooms, availability] = await Promise.all([
    getRooms(),
    stay.valid ? getAvailability(stay.arrivee, stay.depart, stay.guests) : Promise.resolve(null),
  ]);

  const sorted = [...rooms].sort((a, b) => (sp.tri === "prix-desc" ? b.price_per_night - a.price_per_night : a.price_per_night - b.price_per_night));
  const query = stay.valid ? `arrivee=${stay.arrivee}&depart=${stay.depart}&personnes=${stay.guests}` : "";
  const visible = sorted.filter((r) => r.capacity >= (stay.valid ? stay.guests : 1) || !stay.valid);
  const availableCount = availability ? visible.filter((r) => (availability.get(r.id) ?? 0) > 0).length : visible.length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <SectionTitle eyebrow="Hébergement" title="Nos chambres" intro="Catégories Simple et VIP. Les tarifs affichés marqués « démonstration » sont à confirmer par l'hôtel." />

      <div className="mb-10">
        <QuickSearch />
      </div>

      {stay.valid && (
        <p className="mb-6 text-center text-sm text-ink/70" role="status">
          Séjour du <strong>{stay.arrivee}</strong> au <strong>{stay.depart}</strong> ({nightsBetween(stay.arrivee, stay.depart)} nuit
          {nightsBetween(stay.arrivee, stay.depart) > 1 ? "s" : ""}), {stay.guests} personne{stay.guests > 1 ? "s" : ""} :{" "}
          <strong>{availableCount}</strong> catégorie{availableCount > 1 ? "s" : ""} disponible{availableCount > 1 ? "s" : ""}.{" "}
          <Link href="/chambres" className="text-royal underline">Effacer la recherche</Link>
        </p>
      )}

      <div className="mb-6 flex justify-end gap-2 text-sm">
        <span className="text-ink/60">Trier par prix :</span>
        <Link href={`/chambres?${query ? `${query}&` : ""}tri=prix-asc`} className={sp.tri !== "prix-desc" ? "font-semibold text-navy" : "text-royal"}>croissant</Link>
        <span aria-hidden>·</span>
        <Link href={`/chambres?${query ? `${query}&` : ""}tri=prix-desc`} className={sp.tri === "prix-desc" ? "font-semibold text-navy" : "text-royal"}>décroissant</Link>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-xl bg-white p-8 text-center text-ink/70">Aucune chambre ne correspond à votre recherche.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {visible.map((r) => (
            <RoomCard key={r.id} room={r} remaining={availability ? (availability.get(r.id) ?? 0) : undefined} query={query} />
          ))}
        </div>
      )}
    </div>
  );
}
