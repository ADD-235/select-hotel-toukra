import type { Metadata } from "next";
import { getSettings } from "@/lib/data";
import { SectionTitle } from "@/components/photo";

export const metadata: Metadata = {
  title: "Conditions de réservation",
  description: "Conditions de réservation, horaires d'arrivée et de départ du Select Hôtel Toukra.",
  alternates: { canonical: "/conditions" },
};
export const revalidate = 60;

export default async function ConditionsPage() {
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <SectionTitle eyebrow="Informations" title="Conditions de réservation" />
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <p className="mb-4 text-ink/80">
          Votre demande de réservation est gratuite et sans paiement en ligne. Elle reste <strong>en attente</strong> jusqu&apos;à sa confirmation par l&apos;hôtel.
        </p>
        {s.booking_conditions ? (
          <p className="whitespace-pre-line text-ink/80">{s.booking_conditions}</p>
        ) : (
          <p className="text-ink/70">Les conditions détaillées (annulation, caution, etc.) seront communiquées par l&apos;hôtel.</p>
        )}
        {(s.check_in_time || s.check_out_time) && (
          <p className="mt-4 text-sm text-ink/70">
            {s.check_in_time && <>Heure d&apos;arrivée : {s.check_in_time}. </>}
            {s.check_out_time && <>Heure de départ : {s.check_out_time}.</>}
          </p>
        )}
        <p className="mt-6 text-sm text-ink/60">
          Données personnelles : nous collectons uniquement votre nom, votre téléphone et, si vous le souhaitez, votre e-mail, pour traiter votre demande.
        </p>
      </div>
    </div>
  );
}
