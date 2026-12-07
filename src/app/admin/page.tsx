import Link from "next/link";
import { getServerClient } from "@/lib/supabase/server";
import { Columns, HBars } from "@/components/charts";
import { addDays, compact, dateOf, fcfa, monthKey, monthLabel, monthWindow, todayStr } from "@/lib/stats";

export const dynamic = "force-dynamic";

type R = {
  id: string; reservation_number: string; customer_name: string; check_in: string; check_out: string; guests: number;
  total_price: number; status: "pending" | "confirmed" | "rejected" | "cancelled" | "completed"; is_demo: boolean; created_at: string;
  rooms: { name: string } | null;
};

const dShort = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const sp = await searchParams;
  const withDemo = sp.demo !== "0";
  const supabase = await getServerClient();

  const [{ data: all }, { data: rooms }, { count: unread }] = await Promise.all([
    supabase.from("reservations").select("id, reservation_number, customer_name, check_in, check_out, guests, total_price, status, is_demo, created_at, rooms(name)").order("created_at", { ascending: false }).limit(2000),
    supabase.from("rooms").select("units, status").eq("status", "active"),
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("is_read", false),
  ]);

  const rows = ((all ?? []) as unknown as R[]).filter((r) => withDemo || !r.is_demo);
  const today = todayStr();
  const totalUnits = (rooms ?? []).reduce((s, r) => s + (r.units ?? 0), 0);
  const confirmed = rows.filter((r) => r.status === "confirmed");
  const earns = rows.filter((r) => r.status === "confirmed" || r.status === "completed");

  const pending = rows.filter((r) => r.status === "pending");
  const arrivalsToday = confirmed.filter((r) => r.check_in === today).length;
  const departuresToday = confirmed.filter((r) => r.check_out === today).length;
  const occupiedTonight = confirmed.filter((r) => r.check_in <= today && r.check_out > today).length;
  const occRate = totalUnits ? Math.round((occupiedTonight / totalUnits) * 100) : 0;
  const thisMonth = monthKey(today);
  const monthRevenue = earns.filter((r) => monthKey(r.check_in) === thisMonth).reduce((s, r) => s + r.total_price, 0);

  const months = monthWindow(today);
  const created = months.map((m) => ({ label: monthLabel(m), value: rows.filter((r) => monthKey(dateOf(r.created_at)) === m).length, highlight: m === thisMonth }));
  const revenue = months.map((m) => {
    const v = earns.filter((r) => monthKey(r.check_in) === m).reduce((s, r) => s + r.total_price, 0);
    return { label: monthLabel(m), value: v, display: compact(v), highlight: m === thisMonth };
  });
  const occupancy = Array.from({ length: 14 }, (_, i) => {
    const d = addDays(today, i);
    const n = confirmed.filter((r) => r.check_in <= d && r.check_out > d).length;
    const pct = totalUnits ? Math.min(100, Math.round((n / totalUnits) * 100)) : 0;
    return { label: String(+d.slice(8)), value: pct, display: `${pct}%`, highlight: i === 0 };
  });
  const byStatus = [
    { label: "En attente", value: rows.filter((r) => r.status === "pending").length, color: "#f59e0b" },
    { label: "Confirmées", value: confirmed.length, color: "#10b981" },
    { label: "Terminées", value: rows.filter((r) => r.status === "completed").length, color: "#2563eb" },
    { label: "Refusées", value: rows.filter((r) => r.status === "rejected").length, color: "#f87171" },
    { label: "Annulées", value: rows.filter((r) => r.status === "cancelled").length, color: "#9ca3af" },
  ];
  const upcoming = confirmed.filter((r) => r.check_in >= today).sort((a, b) => a.check_in.localeCompare(b.check_in)).slice(0, 5);

  const kpis = [
    { label: "À traiter", value: String(pending.length), sub: "demandes en attente", cls: "text-amber-700", href: "/admin/reservations?statut=pending" },
    { label: "Occupation ce soir", value: `${occRate} %`, sub: `${occupiedTonight} / ${totalUnits} chambres`, cls: "text-royal" },
    { label: "Arrivées / départs", value: `${arrivalsToday} / ${departuresToday}`, sub: "aujourd'hui", cls: "text-navy" },
    { label: "Revenus du mois", value: compact(monthRevenue), sub: fcfa(monthRevenue), cls: "text-emerald-700" },
  ];
  const card = "rounded-2xl bg-white p-5 shadow-sm";

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-3xl text-navy">Tableau de bord</h1>
        <Link href={withDemo ? "/admin?demo=0" : "/admin"} className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow-sm">
          {withDemo ? "Masquer les données de démo" : "Afficher les données de démo"}
        </Link>
      </div>
      <p className="mt-1 text-sm text-ink/60">Situation au {new Date(today + "T00:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}.</p>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => {
          const inner = (
            <div className={`${card} h-full`}>
              <p className="text-xs text-ink/60 sm:text-sm">{k.label}</p>
              <p className={`mt-1 font-display text-3xl sm:text-4xl ${k.cls}`}>{k.value}</p>
              <p className="mt-1 text-xs text-ink/50">{k.sub}</p>
            </div>
          );
          return k.href ? <Link key={k.label} href={k.href}>{inner}</Link> : <div key={k.label}>{inner}</div>;
        })}
      </div>

      {(unread ?? 0) > 0 && (
        <Link href="/admin/messages" className="mt-3 block rounded-xl bg-gold/15 px-4 py-3 text-sm font-semibold text-navy">
          {unread} nouveau(x) message(s) de contact à lire →
        </Link>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className={card}>
          <h2 className="font-display text-lg text-navy">Demandes reçues par mois</h2>
          <div className="mt-4"><Columns data={created} title="Demandes par mois" /></div>
        </section>
        <section className={card}>
          <h2 className="font-display text-lg text-navy">Revenus par mois <span className="text-xs font-normal text-ink/50">(FCFA, séjours confirmés)</span></h2>
          <div className="mt-4"><Columns data={revenue} barClass="bg-emerald-500" title="Revenus par mois" /></div>
        </section>
        <section className={card}>
          <h2 className="font-display text-lg text-navy">Occupation des 14 prochains jours</h2>
          <div className="mt-4"><Columns data={occupancy} title="Occupation" fixedMax={100} /></div>
        </section>
        <section className={card}>
          <h2 className="font-display text-lg text-navy">Répartition des réservations</h2>
          <div className="mt-4"><HBars data={byStatus} title="Répartition par statut" /></div>
        </section>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className={card}>
          <div className="flex items-center justify-between"><h2 className="font-display text-lg text-navy">À traiter</h2><Link href="/admin/reservations?statut=pending" className="text-xs text-royal underline">Tout voir</Link></div>
          <ul className="mt-3 divide-y divide-navy/10">
            {pending.length === 0 && <li className="py-2 text-sm text-ink/60">Rien en attente.</li>}
            {pending.slice(0, 5).map((r) => (
              <li key={r.id}><Link href={`/admin/reservations/${r.id}`} className="flex items-center justify-between gap-2 py-2 text-sm hover:text-royal">
                <span className="min-w-0 truncate">{r.customer_name} · {r.rooms?.name}</span><span className="shrink-0 text-xs text-ink/60">{dShort(r.check_in)} → {dShort(r.check_out)}</span>
              </Link></li>
            ))}
          </ul>
        </section>
        <section className={card}>
          <div className="flex items-center justify-between"><h2 className="font-display text-lg text-navy">Prochaines arrivées</h2><Link href="/admin/reservations?statut=confirmed" className="text-xs text-royal underline">Tout voir</Link></div>
          <ul className="mt-3 divide-y divide-navy/10">
            {upcoming.length === 0 && <li className="py-2 text-sm text-ink/60">Aucune arrivée prévue.</li>}
            {upcoming.map((r) => (
              <li key={r.id}><Link href={`/admin/reservations/${r.id}`} className="flex items-center justify-between gap-2 py-2 text-sm hover:text-royal">
                <span className="min-w-0 truncate">{r.customer_name} · {r.rooms?.name}</span><span className="shrink-0 text-xs text-ink/60">{r.check_in === today ? "Aujourd'hui" : dShort(r.check_in)}</span>
              </Link></li>
            ))}
          </ul>
        </section>
      </div>
      <p className="mt-4 text-xs text-ink/50">Occupation calculée sur les réservations confirmées, sans tenir compte des dates bloquées.</p>
    </div>
  );
}
