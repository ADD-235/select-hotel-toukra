import Link from "next/link";
import { getServerClient } from "@/lib/supabase/server";
import { STATUS_UI, type ReservationRow, type Status } from "@/lib/reservations";

export const dynamic = "force-dynamic";

const FILTERS: { v: string; l: string }[] = [
  { v: "", l: "Toutes" },
  { v: "pending", l: "En attente" },
  { v: "confirmed", l: "Confirmées" },
  { v: "completed", l: "Terminées" },
  { v: "rejected", l: "Refusées" },
  { v: "cancelled", l: "Annulées" },
];

const fcfa = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} FCFA`;
const fmt = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });

export default async function ReservationsPage({ searchParams }: { searchParams: Promise<{ statut?: string; q?: string }> }) {
  const sp = await searchParams;
  const statut = sp.statut ?? "";
  const q = (sp.q ?? "").trim().replace(/[%,()]/g, "");
  const supabase = await getServerClient();

  let query = supabase.from("reservations").select("*, rooms(name)").order("created_at", { ascending: false }).limit(200);
  if (statut) query = query.eq("status", statut);
  if (q) query = query.or(`customer_name.ilike.%${q}%,customer_phone.ilike.%${q}%,reservation_number.ilike.%${q}%`);
  const { data, error } = await query;
  const rows = (data ?? []) as unknown as ReservationRow[];

  return (
    <div>
      <h1 className="font-display text-3xl text-navy">Réservations</h1>

      <form className="mt-4 flex gap-2">
        {statut && <input type="hidden" name="statut" value={statut} />}
        <input name="q" defaultValue={q} placeholder="Nom, téléphone ou numéro…" className="min-w-0 flex-1 rounded-lg border border-navy/20 bg-white px-3 py-2 text-sm" />
        <button className="rounded-lg bg-royal px-4 py-2 text-sm font-semibold text-white">Rechercher</button>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link key={f.v} href={`/admin/reservations?${new URLSearchParams({ ...(f.v ? { statut: f.v } : {}), ...(q ? { q } : {}) })}`}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${statut === f.v ? "bg-navy text-white" : "bg-white text-navy"}`}>{f.l}</Link>
        ))}
      </div>

      {error && <p className="mt-4 text-sm text-red-600">Erreur de chargement : {error.message}</p>}
      {!error && rows.length === 0 && <p className="mt-6 text-sm text-ink/60">Aucune réservation.</p>}

      <ul className="mt-4 space-y-3">
        {rows.map((r) => (
          <li key={r.id}>
            <Link href={`/admin/reservations/${r.id}`} className="block rounded-2xl bg-white p-4 shadow-sm hover:ring-2 hover:ring-royal/30">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-navy">{r.customer_name} {r.is_demo && <span className="ml-1 rounded bg-gold/20 px-1.5 text-[10px] font-bold text-gold">DÉMO</span>}</p>
                  <p className="font-mono text-xs text-ink/60">{r.reservation_number}</p>
                </div>
                <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${STATUS_UI[r.status as Status].cls}`}>{STATUS_UI[r.status as Status].label}</span>
              </div>
              <p className="mt-2 text-sm text-ink/80">{r.rooms?.name ?? "—"} · {fmt(r.check_in)} → {fmt(r.check_out)} · {r.guests} pers.</p>
              <p className="mt-1 text-sm font-semibold text-navy">{fcfa(r.total_price)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
