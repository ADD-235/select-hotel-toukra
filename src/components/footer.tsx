import Link from "next/link";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import type { HotelSettings } from "@/lib/types";
import { telLink, waLink } from "@/lib/utils-hotel";

export function Footer({ settings }: { settings: HotelSettings }) {
  const wa = waLink(settings.whatsapp ?? settings.phone);
  const tel = telLink(settings.phone);

  return (
    <footer className="bg-navy text-white/80">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl text-gold">{settings.hotel_name}</p>
          {settings.slogan && <p className="mt-2 text-sm italic">{settings.slogan}</p>}
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-gold">Navigation</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/chambres" className="hover:text-gold">Nos chambres</Link></li>
            <li><Link href="/services" className="hover:text-gold">Nos services</Link></li>
            <li><Link href="/galerie" className="hover:text-gold">Galerie</Link></li>
            <li><Link href="/reservation" className="hover:text-gold">Réserver</Link></li>
            <li><Link href="/reservation/suivi" className="hover:text-gold">Suivre ma réservation</Link></li>
            <li><Link href="/conditions" className="hover:text-gold">Conditions de réservation</Link></li>
            <li><Link href="/contact" className="hover:text-gold">Contact</Link></li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-gold">Nous joindre</p>
          <ul className="space-y-3 text-sm">
            {settings.address && (
              <li className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-gold" />{settings.address}</li>
            )}
            {settings.phone && tel && (
              <li className="flex gap-2"><Phone size={16} className="mt-0.5 shrink-0 text-gold" /><a href={tel} className="hover:text-gold">{settings.phone}</a></li>
            )}
            {wa && (
              <li className="flex gap-2"><MessageCircle size={16} className="mt-0.5 shrink-0 text-gold" /><a href={wa} target="_blank" rel="noopener noreferrer" className="hover:text-gold">WhatsApp</a></li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">
        © {new Date().getFullYear()} {settings.hotel_name}. Tous droits réservés.
      </div>
    </footer>
  );
}
