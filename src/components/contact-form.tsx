"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { getBrowserClient } from "@/lib/supabase/browser";

const ERRORS: Record<string, string> = {
  INVALID_NAME: "Veuillez saisir votre nom (2 caractères minimum).",
  INVALID_PHONE: "Numéro de téléphone invalide (ex. +235 60 00 00 00).",
  INVALID_EMAIL: "Adresse e-mail invalide.",
  INVALID_MESSAGE: "Votre message doit contenir entre 5 et 2000 caractères.",
  RATE_LIMITED: "Trop de messages envoyés. Réessayez dans une heure ou appelez-nous.",
};

function friendly(message: string) {
  const code = Object.keys(ERRORS).find((c) => message.includes(c));
  return code ? ERRORS[code] : "Une erreur est survenue. Veuillez réessayer ou nous appeler.";
}

export function ContactForm({ services, defaultServiceId }: { services: { id: string; name: string }[]; defaultServiceId?: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (form.get("website")) return; // champ piège anti-spam
    const db = getBrowserClient();
    if (!db) return setError("Service momentanément indisponible.");
    setStatus("sending");
    setError("");
    const { error: err } = await db.rpc("submit_contact_message", {
      p_name: String(form.get("name") ?? ""),
      p_phone: String(form.get("phone") ?? ""),
      p_email: String(form.get("email") ?? "") || null,
      p_message: String(form.get("message") ?? ""),
      p_service_id: String(form.get("service") ?? "") || null,
    });
    if (err) {
      setStatus("idle");
      return setError(friendly(err.message));
    }
    setStatus("done");
  }

  if (status === "done") {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm" role="status">
        <CheckCircle2 className="mx-auto text-emerald-600" size={44} />
        <h3 className="mt-4 font-display text-2xl text-navy">Message envoyé</h3>
        <p className="mt-2 text-ink/70">Merci. L&apos;hôtel vous répondra rapidement.</p>
      </div>
    );
  }

  const field = "mt-1 w-full rounded-lg border border-navy/20 bg-white px-3 py-2.5 text-sm focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/30";

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm" noValidate={false}>
      <label className="block text-sm font-medium text-navy">Nom complet *
        <input name="name" required minLength={2} maxLength={100} autoComplete="name" className={field} />
      </label>
      <label className="block text-sm font-medium text-navy">Téléphone *
        <input name="phone" type="tel" required autoComplete="tel" placeholder="+235 …" className={field} />
      </label>
      <label className="block text-sm font-medium text-navy">E-mail (facultatif)
        <input name="email" type="email" maxLength={150} autoComplete="email" className={field} />
      </label>
      {services.length > 0 && (
        <label className="block text-sm font-medium text-navy">Sujet (facultatif)
          <select name="service" defaultValue={defaultServiceId ?? ""} className={field}>
            <option value="">Question générale</option>
            {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
      )}
      <label className="block text-sm font-medium text-navy">Message *
        <textarea name="message" required minLength={5} maxLength={2000} rows={5} className={field} />
      </label>
      {/* Champ piège : invisible pour les humains */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>Site web<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={status === "sending"} className="w-full rounded-full bg-royal px-6 py-3 font-semibold text-white transition hover:brightness-110 disabled:opacity-60">
        {status === "sending" ? "Envoi…" : "Envoyer le message"}
      </button>
    </form>
  );
}
