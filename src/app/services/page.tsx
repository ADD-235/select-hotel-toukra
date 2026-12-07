import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, Sparkles } from "lucide-react";
import { getServices, getSettings } from "@/lib/data";
import { SERVICE_ICONS } from "@/lib/service-icons";
import { waLink } from "@/lib/utils-hotel";
import { Photo, SectionTitle } from "@/components/photo";

export const metadata: Metadata = {
  title: "Nos services",
  description: "Restaurant, bar, jardin, night-club et espaces pour événements et réunions au Select Hôtel Toukra, N'Djamena.",
  alternates: { canonical: "/services" },
};
export const revalidate = 60;

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([getServices(), getSettings()]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <SectionTitle eyebrow="Services" title="Nos services" intro="Restaurant, bar, jardin, night-club et espaces pour vos événements et réunions." />
      <div className="grid gap-8 md:grid-cols-2">
        {services.map((s) => {
          const Icon = SERVICE_ICONS[s.slug] ?? Sparkles;
          const wa = waLink(settings.whatsapp ?? settings.phone, `Bonjour, je souhaite des informations sur : ${s.name}.`);
          return (
            <article key={s.id} id={s.slug} className="flex flex-col overflow-hidden rounded-2xl border border-gold/20 bg-white shadow-sm">
              <div className="relative aspect-[16/9]">
                <Photo src={s.image} alt={s.name} />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h2 className="flex items-center gap-3 font-display text-2xl text-navy"><Icon className="text-gold" size={24} /> {s.name}</h2>
                {s.description && <p className="mt-3 flex-1 text-ink/75">{s.description}</p>}
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Link href={`/contact?service=${s.slug}`} className="rounded-full bg-royal px-4 py-2.5 text-center text-sm font-semibold text-white">
                    Demander des informations
                  </Link>
                  {wa && (
                    <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-full border border-navy px-4 py-2.5 text-sm font-semibold text-navy">
                      <MessageCircle size={16} /> WhatsApp
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
