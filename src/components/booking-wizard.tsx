"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ChevronLeft, MessageCircle } from "lucide-react";
import { getBrowserClient } from "@/lib/supabase/browser";
import type { Room } from "@/lib/types";
import { formatFCFA, nightsBetween, waLink } from "@/lib/utils-hotel";

type Props = {
  rooms: Room[];
  hotelName: string;
  whatsapp: string | null;
  initial: { chambre?: string; arrivee?: string; depart?: string; personnes?: string };
};

type Done = { reservation_number: string; total_price: number; nights: number; room_name: string };

const ERRORS: Record<string, string> = {
  INVALID_NAME: "Veuillez saisir votre nom complet.",
  INVALID_PHONE: "Numéro de téléphone invalide (ex. +235 60 00 00 00).",
  INVALID_EMAIL: "Adresse e-mail invalide.",
  INVALID_DATES: "Dates invalides : l'arrivée doit être aujourd'hui ou plus tard, et le séjour de 30 nuits maximum.",
  INVALID_GUESTS: "Nombre de personnes invalide.",
  CAPACITY_EXCEEDED: "Cette catégorie n'accepte pas autant de personnes.",
  ROOM_UNAVAILABLE: "Cette chambre n'est plus disponible sur ces dates. Choisissez d'autres dates ou une autre catégorie.",
  ROOM_NOT_FOUND: "Cette chambre n'est plus proposée.",
  RATE_LIMITED: "Trop de demandes en peu de temps. Réessayez plus tard ou appelez l'hôtel.",
};

function friendly(message: string) {
  const code = Object.keys(ERRORS).find((c) => message.includes(c));
  return code ? ERRORS[code] : "Une erreur est survenue. Veuillez réessayer ou appeler l'hôtel.";
}

const PHONE_RE = /^\+?[0-9 ]{8,16}$/;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function BookingWizard({ rooms, hotelName, whatsapp, initial }: Props) {
  const [step, setStep] = useState(1);
  const [today, setToday] = useState("");
  const [roomSlug, setRoomSlug] = useState(rooms.find((r) => r.slug === initial.chambre)?.slug ?? rooms[0]?.slug ?? "");
  const [arrivee, setArrivee] = useState(initial.arrivee ?? "");
  const [depart, setDepart] = useState(initial.depart ?? "");
  const [guests, setGuests] = useState(String(Math.max(1, parseInt(initial.personnes ?? "2", 10) || 2)));
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [requests, setRequests] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Done | null>(null);

  useEffect(() => {
    setToday(new Date(Date.now() + 3_600_000).toISOString().slice(0, 10)); // N'Djamena UTC+1
  }, []);

  const room = useMemo(() => rooms.find((r) => r.slug === roomSlug), [rooms, roomSlug]);
  const nights = arrivee && depart && depart > arrivee ? nightsBetween(arrivee, depart) : 0;
  const estimate = room ? nights * room.price_per_night : 0;

  async function goStep2(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!room) return setError("Choisissez une catégorie de chambre.");
    if (!arrivee || !depart) return setError("Choisissez vos dates d'arrivée et de départ.");
    if (arrivee < today) return setError("La date d'arrivée ne peut pas être dans le passé.");
    if (depart <= arrivee) return setError("La date de départ doit être après la date d'arrivée.");
    if (nights > 30) return setError("Le séjour est limité à 30 nuits. Contactez l'hôtel pour un séjour plus long.");
    if (+guests > room.capacity) return setError(`Cette catégorie accepte ${room.capacity} personne${room.capacity > 1 ? "s" : ""} au maximum.`);

    const db = getBrowserClient();
    if (!db) return setError("Service momentanément indisponible.");
    setBusy(true);
    const { data, error: err } = await db.rpc("get_available_rooms", { p_check_in: arrivee, p_check_out: depart, p_guests: +guests });
    setBusy(false);
    if (err) return setError(friendly(err.message));
    const free = ((data ?? []) as { room_id: string }[]).some((r) => r.room_id === room.id);
    if (!free) return setError("Cette catégorie n'est pas disponible sur ces dates. Essayez d'autres dates ou l'autre catégorie.");
    setStep(2);
  }

  function goStep3(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Veuillez saisir votre nom complet.");
    if (!PHONE_RE.test(phone.trim())) return setError("Numéro de téléphone invalide (ex. +235 60 00 00 00).");
    if (email.trim() && !EMAIL_RE.test(email.trim())) return setError("Adresse e-mail invalide.");
    setStep(3);
  }

  async function submit() {
    if (honeypot || !room) return;
    const db = getBrowserClient();
    if (!db) return setError("Service momentanément indisponible.");
    setBusy(true);
    setError("");
    const { data, error: err } = await db.rpc("create_reservation", {
      p_room_id: room.id,
      p_check_in: arrivee,
      p_check_out: depart,
      p_guests: +guests,
      p_customer_name: name.trim(),
      p_customer_phone: phone.trim(),
      p_customer_email: email.trim() || null,
      p_special_requests: requests.trim() || null,
    });
    setBusy(false);
    if (err) return setError(friendly(err.message));
    setDone(data as Done);
  }

  const field = "mt-1 w-full rounded-lg border border-navy/20 bg-white px-3 py-2.5 text-sm focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/30";

  // ---------- Confirmation ----------
  if (done) {
    const wa = waLink(
      whatsapp,
      `Bonjour ${hotelName}, je viens d'envoyer une demande de réservation.\nN° ${done.reservation_number}\nChambre : ${done.room_name}\nDu ${arrivee} au ${depart} (${done.nights} nuit${done.nights > 1 ? "s" : ""})\nPersonnes : ${guests}\nTotal : ${formatFCFA(done.total_price)}\nNom : ${name.trim()}`,
    );
    return (
      <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm" role="status">
        <CheckCircle2 className="mx-auto text-emerald-600" size={56} />
        <h2 className="mt-4 font-display text-3xl text-navy">Demande envoyée</h2>
        <p className="mt-2 text-ink/70">Votre demande est <strong>en attente de confirmation</strong> par l&apos;hôtel.</p>
        <p className="mt-6 text-sm text-ink/60">Numéro de réservation</p>
        <p className="font-mono text-2xl font-semibold tracking-wider text-royal">{done.reservation_number}</p>
        <p className="mt-1 text-xs text-ink/60">Conservez ce numéro : il sert, avec votre téléphone, à suivre votre demande.</p>
        <dl className="mx-auto mt-6 max-w-sm space-y-1 text-left text-sm">
          <div className="flex justify-between"><dt className="text-ink/60">Chambre</dt><dd>{done.room_name}</dd></div>
          <div className="flex justify-between"><dt className="text-ink/60">Séjour</dt><dd>{arrivee} → {depart}</dd></div>
          <div className="flex justify-between"><dt className="text-ink/60">Nuits</dt><dd>{done.nights}</dd></div>
          <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatFCFA(done.total_price)}</dd></div>
        </dl>
        <div className="mt-8 flex flex-col gap-3">
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white">
              <MessageCircle size={18} /> Contacter l&apos;hôtel sur WhatsApp
            </a>
          )}
          <Link href="/reservation/suivi" className="rounded-full border border-navy px-6 py-3 font-semibold text-navy">Suivre ma réservation</Link>
          <Link href="/" className="text-sm text-royal underline">Retour à l&apos;accueil</Link>
        </div>
      </div>
    );
  }

  // ---------- Tunnel ----------
  return (
    <div className="mx-auto max-w-2xl">
      <ol className="mb-8 flex items-center justify-center gap-2 text-sm" aria-label="Étapes de réservation">
        {["Séjour", "Vos informations", "Récapitulatif"].map((label, i) => (
          <li key={label} className={`flex items-center gap-2 ${step === i + 1 ? "font-semibold text-navy" : "text-ink/50"}`} aria-current={step === i + 1 ? "step" : undefined}>
            <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs ${step >= i + 1 ? "bg-royal text-white" : "bg-gray-200"}`}>{i + 1}</span>
            <span className="hidden sm:inline">{label}</span>
            {i < 2 && <span aria-hidden className="mx-1 h-px w-6 bg-gold/60" />}
          </li>
        ))}
      </ol>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        {step === 1 && (
          <form onSubmit={goStep2} className="space-y-4">
            <h2 className="font-display text-2xl text-navy">Informations du séjour</h2>
            <label className="block text-sm font-medium text-navy">Catégorie de chambre
              <select className={field} value={roomSlug} onChange={(e) => setRoomSlug(e.target.value)}>
                {rooms.map((r) => <option key={r.id} value={r.slug}>{r.name} : {formatFCFA(r.price_per_night)} / nuit{r.is_demo ? " (démo)" : ""}</option>)}
              </select>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-navy">Date d&apos;arrivée
                <input type="date" className={field} min={today} value={arrivee} onChange={(e) => setArrivee(e.target.value)} required />
              </label>
              <label className="block text-sm font-medium text-navy">Date de départ
                <input type="date" className={field} min={arrivee || today} value={depart} onChange={(e) => setDepart(e.target.value)} required />
              </label>
            </div>
            <label className="block text-sm font-medium text-navy">Nombre de personnes
              <select className={field} value={guests} onChange={(e) => setGuests(e.target.value)}>
                {Array.from({ length: room?.capacity ?? 4 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            {nights > 0 && room && <p className="rounded-lg bg-sand p-3 text-sm">{nights} nuit{nights > 1 ? "s" : ""} · estimation {formatFCFA(estimate)}</p>}
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={busy || rooms.length === 0} className="w-full rounded-full bg-royal px-6 py-3 font-semibold text-white disabled:opacity-60">
              {busy ? "Vérification…" : "Vérifier la disponibilité et continuer"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={goStep3} className="space-y-4">
            <h2 className="font-display text-2xl text-navy">Vos informations</h2>
            <label className="block text-sm font-medium text-navy">Nom complet *
              <input className={field} value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={100} autoComplete="name" />
            </label>
            <label className="block text-sm font-medium text-navy">Téléphone *
              <input className={field} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="+235 60 00 00 00" autoComplete="tel" />
            </label>
            <label className="block text-sm font-medium text-navy">E-mail (facultatif)
              <input className={field} type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={150} autoComplete="email" />
            </label>
            <label className="block text-sm font-medium text-navy">Demandes particulières (facultatif)
              <textarea className={field} rows={3} maxLength={1000} value={requests} onChange={(e) => setRequests(e.target.value)} />
            </label>
            <div className="absolute -left-[9999px]" aria-hidden="true">
              <label>Site web<input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} /></label>
            </div>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-3">
              <button type="button" onClick={() => { setError(""); setStep(1); }} className="flex items-center gap-1 rounded-full border border-navy px-5 py-3 font-semibold text-navy"><ChevronLeft size={16} /> Retour</button>
              <button type="submit" className="flex-1 rounded-full bg-royal px-6 py-3 font-semibold text-white">Continuer</button>
            </div>
          </form>
        )}

        {step === 3 && room && (
          <div className="space-y-5">
            <h2 className="font-display text-2xl text-navy">Récapitulatif</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-ink/60">Chambre</dt><dd className="font-medium">{room.name}</dd></div>
              <div className="flex justify-between"><dt className="text-ink/60">Arrivée</dt><dd>{arrivee}</dd></div>
              <div className="flex justify-between"><dt className="text-ink/60">Départ</dt><dd>{depart}</dd></div>
              <div className="flex justify-between"><dt className="text-ink/60">Nombre de nuits</dt><dd>{nights}</dd></div>
              <div className="flex justify-between"><dt className="text-ink/60">Prix par nuit</dt><dd>{formatFCFA(room.price_per_night)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink/60">Personnes</dt><dd>{guests}</dd></div>
              <div className="flex justify-between border-t border-gold/30 pt-2 text-base font-semibold text-navy"><dt>Total</dt><dd>{formatFCFA(estimate)}</dd></div>
            </dl>
            <dl className="space-y-1 rounded-lg bg-sand p-4 text-sm">
              <div><dt className="inline text-ink/60">Nom : </dt><dd className="inline">{name}</dd></div>
              <div><dt className="inline text-ink/60">Téléphone : </dt><dd className="inline">{phone}</dd></div>
              {email && <div><dt className="inline text-ink/60">E-mail : </dt><dd className="inline">{email}</dd></div>}
              {requests && <div><dt className="inline text-ink/60">Demandes : </dt><dd className="inline">{requests}</dd></div>}
            </dl>
            <p className="text-xs text-ink/60">Aucun paiement en ligne. Le montant est recalculé par le serveur. L&apos;hôtel confirmera ensuite votre demande. Vos données servent uniquement à traiter cette demande.</p>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-3">
              <button type="button" onClick={() => { setError(""); setStep(2); }} className="flex items-center gap-1 rounded-full border border-navy px-5 py-3 font-semibold text-navy"><ChevronLeft size={16} /> Retour</button>
              <button type="button" onClick={submit} disabled={busy} className="flex-1 rounded-full bg-gold px-6 py-3 font-semibold text-navy disabled:opacity-60">
                {busy ? "Envoi…" : "Confirmer ma demande de réservation"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
