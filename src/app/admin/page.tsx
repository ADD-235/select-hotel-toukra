import { getServerClient } from "@/lib/supabase/server";

async function count(status?: string) {
  const supabase = await getServerClient();
  let q = supabase.from("reservations").select("id", { count: "exact", head: true });
  if (status) q = q.eq("status", status);
  const { count: n } = await q;
  return n ?? 0;
}

export default async function AdminHome() {
  const [pending, confirmed, total] = await Promise.all([count("pending"), count("confirmed"), count()]);
  const cards = [
    { label: "À traiter (en attente)", value: pending, cls: "text-amber-700" },
    { label: "Confirmées", value: confirmed, cls: "text-emerald-700" },
    { label: "Total des réservations", value: total, cls: "text-navy" },
  ];
  return (
    <div>
      <h1 className="font-display text-3xl text-navy">Tableau de bord</h1>
      <p className="mt-1 text-sm text-ink/60">Connexion réussie. Les statistiques complètes et la gestion des réservations arrivent à l&apos;étape suivante.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-ink/60">{c.label}</p>
            <p className={`mt-2 font-display text-4xl ${c.cls}`}>{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
