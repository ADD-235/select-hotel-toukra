import Link from "next/link";
import { getServerClient } from "@/lib/supabase/server";
import { getRole } from "@/lib/admin";
import { AdminOnly } from "@/components/admin-only";

export const dynamic = "force-dynamic";
const STATUS: Record<string, string> = { active: "Ouverte", inactive: "Fermée", maintenance: "Maintenance" };

export default async function RoomsAdmin() {
  if ((await getRole()) !== "admin") return <AdminOnly />;
  const supabase = await getServerClient();
  const { data: rooms } = await supabase.from("rooms").select("id, name, price_per_night, units, status, is_demo, images").order("price_per_night");
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-navy">Chambres</h1>
        <Link href="/admin/chambres/nouvelle" className="rounded-full bg-royal px-4 py-2 text-sm font-semibold text-white">+ Nouvelle</Link>
      </div>
      <ul className="mt-4 space-y-3">
        {(rooms ?? []).map((r) => (
          <li key={r.id}>
            <Link href={`/admin/chambres/${r.id}`} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm hover:ring-2 hover:ring-royal/30">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {r.images?.[0]?.url ? <img src={r.images[0].url} alt="" className="size-16 rounded-lg object-cover" /> : <div className="size-16 rounded-lg bg-navy/10" />}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-navy">{r.name} {r.is_demo && <span className="ml-1 rounded bg-gold/20 px-1.5 text-[10px] font-bold text-gold">DÉMO</span>}</p>
                <p className="text-sm text-ink/70">{new Intl.NumberFormat("fr-FR").format(r.price_per_night)} FCFA / nuit · {r.units} chambre(s) · {STATUS[r.status] ?? r.status}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
