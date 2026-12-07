import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { getServerClient } from "@/lib/supabase/server";
import { NEXT, STATUS_UI, waNumber, type ReservationRow, type Status } from "@/lib/reservations";
import { changeStatus } from "../actions";

export const dynamic = "force-dynamic";

const fcfa = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} FCFA`;
const fmt = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("fr-FR", { weekday: "short", day: "2-digit", month: "long", year: "numeric" });
const nights = (a: string, b: string) => Math.round((+new Date(b) - +new Date(a)) / 86400000);

export default async function ReservationDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ err?: string; ok?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await getServerClient();
  const { data } = await supabase.from("reservations").select("*, rooms(name)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const r = data as unknown as ReservationRow;
  const { data: events } = await supabase.from("reservation_events").select("from_status, to_status, created_at").eq("reservation_id", id).order("created_at", { ascending: false });

  const st = r.status as Status;
  const hello = `Bonjour ${r.customer_name}, `;
  const msg: Record<Status, string> = {
    pending: `${hello}nous avons bien reçu votre demande ${r.reservation_number} au Select Hôtel Toukra. Nous revenons vers vous très vite.`,
    confirmed: `${hello}votre réservation ${r.reservation_number} est CONFIRMÉE : ${r.rooms?.name}, du ${fmt(r.check_in)} au ${fmt(r.check_out)}. À bientôt au Select Hôtel Toukra !`,
    rejected: `${hello}nous ne pouvons malheureusement pas accepter la demande ${r.reservation_number} pour ces dates. Contactez-nous pour d'autres dates.`,
    cancelled: `${hello}votre réservation ${r.reservation_number} a été annulée.`,
    completed: `${hello}merci pour votre séjour au Select Hôtel Toukra. À bientôt !`,
  };
  const wa = `https://wa.me/${waNumber(r.customer_phone)}?text=${encodeURIComponent(msg[st])}`;
  const tone = { ok: "bg-emerald-600 text-white", danger: "bg-red-600 text-white", neutral: "bg-gray-200 text-navy" };

  return (
    <div className="max-w-2xl">
      <Link href="/admin/reservations" className="text-sm text-royal underline">← Retour aux réservations</Link>

      {sp.err && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{sp.err}</p>}
      {sp.ok && <p role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">Statut mis à jour.</p>}

      <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl text-navy">{r.customer_name}</h1>
            <p className="font-mono text-xs text-ink/60">{r.reservation_number}{r.is_demo && " · DÉMO"}</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_UI[st].cls}`}>{STATUS_UI[st].label}</span>
        </div>
        <dl className="mt-4 space-y-2 text-sm">
          <Row k="Chambre" v={r.rooms?.name ?? "—"} />
          <Row k="Arrivée" v={fmt(r.check_in)} />
          <Row k="Départ" v={fmt(r.check_out)} />
          <Row k="Durée" v={`${nights(r.check_in, r.check_out)} nuit(s)`} />
          <Row k="Personnes" v={String(r.guests)} />
          <Row k="Téléphone" v={r.customer_phone} />
          {r.customer_email && <Row k="E-mail" v={r.customer_email} />}
          <Row k="Origine" v={r.source === "admin" ? "Saisie par l'hôtel" : "Site web"} />
          <Row k="Reçue le" v={new Date(r.created_at).toLocaleString("fr-FR")} />
          <Row k="Total" v={fcfa(r.total_price)} bold />
        </dl>
        {r.special_requests && <p className="mt-4 rounded-lg bg-sand p-3 text-sm"><span className="font-semibold text-navy">Demande : </span>{r.special_requests}</p>}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white"><MessageCircle className="size-4" /> WhatsApp</a>
        <a href={`tel:${r.customer_phone}`} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-navy shadow-sm"><Phone className="size-4" /> Appeler</a>
      </div>

      {NEXT[st].length > 0 && (
        <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-navy">Actions</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {NEXT[st].map((a) => (
              <form key={a.to} action={changeStatus}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="to" value={a.to} />
                <button className={`rounded-full px-5 py-2 text-sm font-semibold ${tone[a.tone]}`}>{a.label}</button>
              </form>
            ))}
          </div>
          <p className="mt-3 text-xs text-ink/60">Après avoir confirmé, envoyez le message WhatsApp au client.</p>
        </div>
      )}

      {events && events.length > 0 && (
        <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-navy">Historique</p>
          <ul className="mt-2 space-y-1 text-sm text-ink/80">
            {events.map((e, i) => (
              <li key={i}>{new Date(e.created_at).toLocaleString("fr-FR")} — {e.from_status ? STATUS_UI[e.from_status as Status]?.label : "Création"} → <b>{STATUS_UI[e.to_status as Status]?.label}</b></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return <div className={`flex justify-between gap-4 ${bold ? "font-semibold text-navy" : ""}`}><dt className="text-ink/60">{k}</dt><dd className="text-right">{v}</dd></div>;
}
