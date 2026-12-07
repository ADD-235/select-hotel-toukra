import type { Metadata } from "next";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { getServices, getSettings } from "@/lib/data";
import { telLink, waLink } from "@/lib/utils-hotel";
import { ContactForm } from "@/components/contact-form";
import { SectionTitle } from "@/components/photo";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contactez le Select Hôtel Toukra à N'Djamena : téléphone, WhatsApp, adresse et formulaire de contact.",
  alternates: { canonical: "/contact" },
};
export const dynamic = "force-dynamic";

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const wa = waLink(settings.whatsapp ?? settings.phone, "Bonjour, je souhaite des informations sur Select Hôtel Toukra.");
  const tel = telLink(settings.phone);
  const defaultService = services.find((s) => s.slug === service);
  const mapsUrl = settings.maps_url;
  const embed = mapsUrl && mapsUrl.includes("/maps/embed") ? mapsUrl : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <SectionTitle eyebrow="Contact" title="Nous contacter" />
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <ul className="space-y-4">
            {settings.address && <li className="flex gap-3"><MapPin className="mt-0.5 shrink-0 text-gold" size={20} />{settings.address}</li>}
            {settings.phone && tel && <li className="flex gap-3"><Phone className="mt-0.5 shrink-0 text-gold" size={20} /><a href={tel} className="hover:text-royal">{settings.phone}</a></li>}
          </ul>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white">
              <MessageCircle size={18} /> Écrire sur WhatsApp
            </a>
          )}

          <div className="mt-8 overflow-hidden rounded-2xl bg-white shadow-sm">
            {embed ? (
              <iframe src={embed} title="Carte de l'hôtel" loading="lazy" className="h-72 w-full border-0" referrerPolicy="no-referrer-when-downgrade" />
            ) : mapsUrl ? (
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="block p-6 text-center font-semibold text-royal">
                Ouvrir l&apos;emplacement dans Google Maps
              </a>
            ) : (
              <p className="p-6 text-center text-sm text-ink/60">La carte sera ajoutée prochainement (emplacement à configurer par l&apos;hôtel).</p>
            )}
          </div>
        </div>

        <ContactForm services={services.map((s) => ({ id: s.id, name: s.name }))} defaultServiceId={defaultService?.id} />
      </div>
    </div>
  );
}
