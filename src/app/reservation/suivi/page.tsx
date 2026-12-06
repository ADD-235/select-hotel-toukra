import type { Metadata } from "next";
import { SectionTitle } from "@/components/photo";
import { TrackForm } from "@/components/track-form";

export const metadata: Metadata = { title: "Suivre ma réservation" };

export default function SuiviPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <SectionTitle eyebrow="Réservation" title="Suivre ma réservation" intro="Saisissez votre numéro de réservation et le téléphone utilisé lors de la demande." />
      <TrackForm />
    </div>
  );
}
