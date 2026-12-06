"use client";

import { useState } from "react";
import { getBrowserClient } from "@/lib/supabase/browser";
import { formatFCFA } from "@/lib/utils-hotel";

type Result = {
  reservation_number: string;
  status: "pending" | "confirmed" | "rejected" | "cancelled" | "completed";
  room_name: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
};

const STATUS: Record<Result["status"], { label: string; cls: string; hint: string }> = {
  pending: { label: "En attente", cls: "bg-amber-100 text-amber-800", hint: "L'hôtel n'a pas encore confirmé votre demande." },
  confirmed: { label: "Confirmée", cls: "bg-emerald-100 text-emerald-800", hint: "Votre réservation est confirmée. À bientôt !" },
  rejected: { label: "Refusée", cls: "bg-red-100 text-red-800", hint: "L'hôtel n'a pas pu accepter cette demande. Contactez-le pour d'autres dates." },
  cancelled: { label: "Annulée", cls: "bg-gray-200 text-gray-700", hint: "Cette réservation a été annulée." },
  completed: { label: "Terminée", cls: "bg-blue-100 text-blue-800", hint: "Séjour terminé. Merci de votre visite." },
};

export function TrackForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const db = getBrowserClient();
    if (!db) return setError("Service momentanément indisponible.");
    setBusy(true);
    setError("");
    setResult(null);
    const { data, error: err } = await db.rpc("track_reservation", {
      p_number: String(form.get("number") ?? ""),
      p_phone: String(form.get("phone") ?? ""),
    });
    setBusy(false);
    if (err) return setError("Une erreur est survenue. Veuillez réessayer.");
    if (!data) return setError("Aucune réservation ne correspond à ce numéro et ce téléphone. Vérifiez vos informations.");
    setResult(data as Result);
  }

  const field = "mt-1 w-full rounded-lg border border-navy/20 bg-white px-3 py-2.5 text-sm focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/30";

  return (
    <div className="mx-auto max-w-md">
      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <label className="block text-sm font-medium text-navy">Numéro de réservation
          <input name="number" required placeholder="SHT-20261205-AB12" className={`${field} uppercase`} autoComplete="off" />
        </label>
        <label className="block text-sm font-medium text-navy">Téléphone utilisé pour la demande
          <input name="phone" type="tel" required placeholder="+235 …" className={field} autoComplete="tel" />
        </label>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy} className="w-full rounded-full bg-royal px-6 py-3 font-semibold text-white disabled:opacity-60">
          {busy ? "Recherche…" : "Voir ma réservation"}
        </button>
      </form>

      {result && (
        <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm" role="status">
          <div className="flex items-center justify-between">
            <p className="font-mono font-semibold text-royal">{result.reservation_number}</p>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS[result.status].cls}`}>{STATUS[result.status].label}</span>
          </div>
          <p className="mt-2 text-sm text-ink/70">{STATUS[result.status].hint}</p>
          <dl className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between"><dt className="text-ink/60">Chambre</dt><dd>{result.room_name}</dd></div>
            <div className="flex justify-between"><dt className="text-ink/60">Séjour</dt><dd>{result.check_in} → {result.check_out}</dd></div>
            <div className="flex justify-between"><dt className="text-ink/60">Personnes</dt><dd>{result.guests}</dd></div>
            <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatFCFA(result.total_price)}</dd></div>
          </dl>
        </div>
      )}
    </div>
  );
}
