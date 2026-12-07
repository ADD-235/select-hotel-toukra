import type { Metadata } from "next";
import Link from "next/link";
import { getRooms, getSettings } from "@/lib/data";
import { BookingWizard } from "@/components/booking-wizard";
import { SectionTitle } from "@/components/photo";

export const metadata: Metadata = {
  title: "Réserver une chambre",
  description: "Envoyez gratuitement votre demande de réservation au Select Hôtel Toukra, N'Djamena. Confirmation par l'hôtel.",
  alternates: { canonical: "/reservation" },
};
export const dynamic = "force-dynamic";

export default async function ReservationPage({ searchParams }: { searchParams: Promise<{ chambre?: string; arrivee?: string; depart?: string; personnes?: string }> }) {
  const sp = await searchParams;
  const [rooms, settings] = await Promise.all([getRooms(), getSettings()]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <SectionTitle eyebrow="Réservation" title="Réserver une chambre" intro="Envoyez votre demande gratuitement : l'hôtel la confirme ensuite." />
      {rooms.length === 0 ? (
        <p className="text-center text-ink/70">Aucune chambre n&apos;est ouverte à la réservation pour le moment. <Link href="/contact" className="text-royal underline">Contactez-nous</Link>.</p>
      ) : (
        <BookingWizard rooms={rooms} hotelName={settings.hotel_name} whatsapp={settings.whatsapp ?? settings.phone} initial={sp} />
      )}
      <p className="mt-8 text-center text-sm text-ink/60">
        Vous avez déjà une demande ? <Link href="/reservation/suivi" className="text-royal underline">Suivre ma réservation</Link>
      </p>
    </div>
  );
}
