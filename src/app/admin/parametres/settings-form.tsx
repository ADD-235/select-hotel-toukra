"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getAuthBrowserClient } from "@/lib/supabase/auth-browser";

export type SettingsData = {
  hotel_name: string; slogan?: string | null; address?: string | null; phone?: string | null; whatsapp?: string | null; email?: string | null;
  maps_url?: string | null; about_text?: string | null; booking_conditions?: string | null; check_in_time?: string | null; check_out_time?: string | null; access_text?: string | null;
};
const field = "mt-1 w-full rounded-lg border border-navy/20 bg-white px-3 py-2.5 text-sm focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/30";

export function SettingsForm({ s }: { s: SettingsData }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const g = (k: string) => String(f.get(k) ?? "").trim() || null;
    setBusy(true); setMsg(null);
    const { error } = await getAuthBrowserClient().from("hotel_settings").upsert({
      id: 1,
      hotel_name: g("hotel_name") ?? "Select Hôtel Toukra",
      slogan: g("slogan"), address: g("address"), phone: g("phone"),
      whatsapp: (g("whatsapp") ?? "").replace(/\D/g, "") || null,
      email: g("email"), maps_url: g("maps_url"), about_text: g("about_text"),
      booking_conditions: g("booking_conditions"), check_in_time: g("check_in_time"), check_out_time: g("check_out_time"), access_text: g("access_text"),
      updated_at: new Date().toISOString(),
    });
    setBusy(false);
    setMsg(error ? { ok: false, t: "Échec : " + error.message } : { ok: true, t: "Enregistré. Le site public sera à jour dans une minute." });
    if (!error) router.refresh();
  }

  const L = ({ k, label, hint, type = "text" }: { k: keyof SettingsData; label: string; hint?: string; type?: string }) => (
    <label className="block text-sm font-medium text-navy">{label} {hint && <span className="font-normal text-ink/50">{hint}</span>}
      <input name={k} type={type} defaultValue={(s[k] as string) ?? ""} className={field} />
    </label>
  );

  return (
    <form onSubmit={save} className="mt-4 space-y-4 rounded-2xl bg-white p-5 shadow-sm">
      <L k="hotel_name" label="Nom de l'hôtel" />
      <L k="slogan" label="Slogan" />
      <L k="address" label="Adresse" />
      <L k="phone" label="Téléphone" hint="(+235 …)" />
      <L k="whatsapp" label="Numéro WhatsApp" hint="(chiffres avec indicatif, ex. 23568489616)" />
      <L k="email" label="E-mail de l'hôtel" type="email" />
      <L k="maps_url" label="Lien Google Maps" hint="(lien « Partager » de la fiche)" />
      <div className="grid grid-cols-2 gap-3">
        <L k="check_in_time" label="Arrivée à partir de" hint="(ex. 14:00)" />
        <L k="check_out_time" label="Départ avant" hint="(ex. 12:00)" />
      </div>
      <label className="block text-sm font-medium text-navy">Présentation de l&apos;hôtel
        <textarea name="about_text" rows={4} defaultValue={s.about_text ?? ""} className={field} />
      </label>
      <label className="block text-sm font-medium text-navy">Comment arriver à l&apos;hôtel <span className="font-normal text-ink/50">(repères, direction, depuis l&apos;aéroport ou le centre-ville…)</span>
        <textarea name="access_text" rows={4} defaultValue={s.access_text ?? ""} className={field} />
      </label>
      <label className="block text-sm font-medium text-navy">Conditions de réservation
        <textarea name="booking_conditions" rows={6} defaultValue={s.booking_conditions ?? ""} className={field} />
      </label>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.t}</p>}
      <button disabled={busy} className="w-full rounded-full bg-royal px-6 py-3 font-semibold text-white disabled:opacity-60">{busy ? "Enregistrement…" : "Enregistrer"}</button>
    </form>
  );
}
