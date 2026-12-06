import Image from "next/image";
import Link from "next/link";
import {
  GraduationCap,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  TreePalm,
  UtensilsCrossed,
  BedDouble,
  type LucideIcon,
} from "lucide-react";
import { getGallery, getRooms, getServices, getSettings } from "@/lib/data";
import { SERVICE_ICONS } from "@/lib/service-icons";
import { telLink, waLink } from "@/lib/utils-hotel";
import { GalleryGrid } from "@/components/gallery-grid";
import { Photo, SectionTitle } from "@/components/photo";
import { QuickSearch } from "@/components/quick-search";
import { RoomCard } from "@/components/room-card";

export const revalidate = 60;

const BENEFITS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: GraduationCap, title: "Emplacement", text: "À Toukra, devant l'université, à N'Djamena." },
  { icon: BedDouble, title: "Hébergement", text: "Chambres Simple et VIP pour votre séjour." },
  { icon: TreePalm, title: "Jardin", text: "Un espace vert au cœur de l'établissement." },
  { icon: UtensilsCrossed, title: "Tout sur place", text: "Restaurant, bar et night-club dans le même lieu." },
];

export default async function HomePage() {
  const [settings, rooms, services, gallery] = await Promise.all([getSettings(), getRooms(), getServices(), getGallery()]);
  const wa = waLink(settings.whatsapp ?? settings.phone, "Bonjour, je souhaite des informations sur Select Hôtel Toukra.");
  const tel = telLink(settings.phone);

  return (
    <>
      {/* HERO */}
      <section className="relative isolate flex min-h-[80vh] items-center justify-center overflow-hidden text-center text-white">
        <Image src="/images/facade-nuit-1.jpg" alt="Façade de Select Hôtel Toukra de nuit" fill priority sizes="100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/80 via-navy/60 to-navy/90" />
        <div className="mx-auto max-w-3xl px-4 pb-24 pt-16">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.35em] text-gold">N&apos;Djamena · Toukra</p>
          <h1 className="font-display text-4xl font-semibold leading-tight sm:text-6xl">Bienvenue à {settings.hotel_name}</h1>
          <p className="mt-5 font-display text-xl italic text-white/90 sm:text-2xl">{settings.slogan ?? "L'hôtel du désir au cœur de l'oasis"}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/chambres" className="w-full rounded-full border border-white/70 px-7 py-3 font-semibold transition hover:bg-white hover:text-navy sm:w-auto">
              Découvrir nos chambres
            </Link>
            <Link href="/reservation" className="w-full rounded-full bg-gold px-7 py-3 font-semibold text-navy transition hover:brightness-110 sm:w-auto">
              Réserver une chambre
            </Link>
          </div>
        </div>
      </section>

      {/* RECHERCHE RAPIDE */}
      <div className="relative z-10 mx-auto -mt-16 max-w-5xl px-4">
        <QuickSearch />
      </div>

      {/* PRÉSENTATION */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold">Notre hôtel</p>
            <h2 className="font-display text-3xl font-semibold text-navy sm:text-4xl">Un havre au cœur de l&apos;oasis</h2>
            <div className="mt-4 h-px w-16 bg-gold" />
            <p className="mt-5 leading-relaxed text-ink/80">
              {settings.about_text ??
                "Select Hôtel Toukra vous accueille à N'Djamena, dans le quartier Toukra, devant l'université. Hébergement, restaurant, bar, jardin, night-club et espaces pour vos événements et réunions."}
            </p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-lg">
            <Image src="/images/jardin-jour.jpg" alt="Le jardin de l'hôtel" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>

      {/* CHAMBRES */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <SectionTitle eyebrow="Hébergement" title="Nos chambres" intro="Choisissez la catégorie qui vous convient et envoyez votre demande en ligne." />
          {rooms.length === 0 ? (
            <p className="text-center text-ink/60">Les chambres seront bientôt disponibles en ligne.</p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {rooms.slice(0, 4).map((r) => (
                <RoomCard key={r.id} room={r} />
              ))}
            </div>
          )}
          <div className="mt-10 text-center">
            <Link href="/chambres" className="inline-block rounded-full border border-navy px-7 py-3 font-semibold text-navy transition hover:bg-navy hover:text-white">
              Voir toutes les chambres
            </Link>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <SectionTitle eyebrow="Services" title="Une expérience complète" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => {
            const Icon = SERVICE_ICONS[s.slug] ?? Sparkles;
            return (
              <Link key={s.id} href="/services" className="group overflow-hidden rounded-2xl border border-gold/20 bg-white shadow-sm transition hover:shadow-lg">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Photo src={s.image} alt={s.name} className="transition duration-300 group-hover:scale-105" />
                </div>
                <div className="flex items-center gap-3 p-5">
                  <Icon className="shrink-0 text-gold" size={22} />
                  <h3 className="font-display text-xl text-navy">{s.name}</h3>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* GALERIE */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <SectionTitle eyebrow="Galerie" title="L'hôtel en images" />
          <GalleryGrid images={gallery.slice(0, 6)} />
          <div className="mt-10 text-center">
            <Link href="/galerie" className="inline-block rounded-full border border-navy px-7 py-3 font-semibold text-navy transition hover:bg-navy hover:text-white">
              Voir toute la galerie
            </Link>
          </div>
        </div>
      </section>

      {/* AVANTAGES */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <SectionTitle eyebrow="Pourquoi nous choisir" title="Les avantages de l'établissement" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-gold/20 bg-white p-6 text-center">
              <Icon className="mx-auto text-royal" size={30} />
              <h3 className="mt-4 font-display text-lg text-navy">{title}</h3>
              <p className="mt-2 text-sm text-ink/70">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section className="bg-navy py-16 text-center text-white">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="font-display text-3xl text-gold">Une question ? Parlons-en</h2>
          <ul className="mt-6 space-y-3 text-white/90">
            {settings.address && (
              <li className="flex items-center justify-center gap-2"><MapPin size={18} className="text-gold" />{settings.address}</li>
            )}
            {settings.phone && tel && (
              <li className="flex items-center justify-center gap-2"><Phone size={18} className="text-gold" /><a href={tel} className="hover:text-gold">{settings.phone}</a></li>
            )}
          </ul>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-full bg-gold px-7 py-3 font-semibold text-navy sm:w-auto">
                <MessageCircle size={18} /> Écrire sur WhatsApp
              </a>
            )}
            <Link href="/contact" className="w-full rounded-full border border-white/70 px-7 py-3 font-semibold sm:w-auto">
              Page contact
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
