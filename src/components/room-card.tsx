import Link from "next/link";
import { Check, Users } from "lucide-react";
import type { Room } from "@/lib/types";
import { formatFCFA } from "@/lib/utils-hotel";
import { DemoBadge, Photo } from "@/components/photo";

/**
 * remaining : undefined = pas de recherche de dates ; 0 = indisponible ; >0 = disponible.
 * query : paramètres de séjour à conserver dans le lien de réservation.
 */
export function RoomCard({ room, remaining, query = "" }: { room: Room; remaining?: number; query?: string }) {
  const first = room.images[0];
  const unavailable = remaining === 0;
  const reserveHref = `/reservation?chambre=${room.slug}${query ? `&${query}` : ""}`;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-gold/20 bg-white shadow-sm">
      <div className="relative aspect-[4/3] w-full">
        <Photo src={first?.url} alt={first?.alt ?? room.name} />
        {room.is_demo && <DemoBadge className="absolute left-3 top-3" />}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-2xl text-navy">{room.name}</h3>
        {room.description && <p className="mt-2 line-clamp-3 text-sm text-ink/70">{room.description}</p>}

        <p className="mt-3 flex items-center gap-2 text-sm text-ink/80">
          <Users size={16} className="text-royal" /> Jusqu&apos;à {room.capacity} personne{room.capacity > 1 ? "s" : ""}
        </p>

        {room.amenities.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {room.amenities.slice(0, 5).map((a) => (
              <li key={a} className="flex items-center gap-1 rounded-full bg-sand px-3 py-1 text-xs text-ink/80">
                <Check size={12} className="text-royal" /> {a}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex items-end justify-between">
          <div>
            <p className="text-2xl font-semibold text-navy">{formatFCFA(room.price_per_night)}</p>
            <p className="text-xs text-ink/60">par nuit</p>
          </div>
          <p
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              unavailable ? "bg-red-100 text-red-700" : remaining === undefined ? "bg-sand text-ink/70" : "bg-emerald-100 text-emerald-700"
            }`}
          >
            {unavailable ? "Indisponible sur ces dates" : remaining === undefined ? "Disponibilité selon vos dates" : "Disponible"}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Link
            href={`/chambres/${room.slug}${query ? `?${query}` : ""}`}
            className="rounded-full border border-navy px-4 py-2.5 text-center text-sm font-semibold text-navy transition hover:bg-navy hover:text-white"
          >
            Voir la chambre
          </Link>
          {unavailable ? (
            <span className="cursor-not-allowed rounded-full bg-gray-200 px-4 py-2.5 text-center text-sm font-semibold text-gray-500">
              Indisponible
            </span>
          ) : (
            <Link
              href={reserveHref}
              className="rounded-full bg-royal px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:brightness-110"
            >
              Réserver cette chambre
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
