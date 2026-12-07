"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Mail, MapPin, Menu, Phone, X } from "lucide-react";

const LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/chambres", label: "Nos chambres" },
  { href: "/services", label: "Nos services" },
  { href: "/galerie", label: "Galerie" },
  { href: "/contact", label: "Contact" },
];

type Contact = { address?: string | null; phone?: string | null; email?: string | null; mapsUrl?: string | null };

export function Header({ hotelName, address, phone, email, mapsUrl }: { hotelName: string } & Contact) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-gold/30 bg-navy text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="font-display text-2xl font-semibold tracking-wide text-gold">SHT</span>
          <span className="hidden text-sm font-medium uppercase tracking-[0.18em] sm:block">{hotelName}</span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigation principale">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-sm transition-colors hover:text-gold ${isActive(l.href) ? "text-gold" : "text-white/85"}`}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/reservation"
            className="rounded-full bg-gold px-5 py-2 text-sm font-semibold text-navy transition hover:brightness-110"
          >
            Réserver maintenant
          </Link>
        </nav>

        <button
          type="button"
          className="rounded-md p-2 lg:hidden"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <nav className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/10 bg-navy px-4 pb-6 lg:hidden" aria-label="Navigation mobile">
          <ul className="flex flex-col">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`block border-b border-white/10 py-3 text-base ${isActive(l.href) ? "text-gold" : "text-white/90"}`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/reservation"
            onClick={() => setOpen(false)}
            className="mt-4 block rounded-full bg-gold px-5 py-3 text-center font-semibold text-navy"
          >
            Réserver maintenant
          </Link>

          {(address || phone || email) && (
            <ul className="mt-6 space-y-4 border-t border-white/15 pt-5 text-sm text-white/90">
              {address && (
                <li className="flex items-start gap-3">
                  <MapPin size={20} className="mt-0.5 shrink-0 text-gold" aria-hidden />
                  {mapsUrl ? (
                    <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-gold">{address}</a>
                  ) : (
                    <span>{address}</span>
                  )}
                </li>
              )}
              {phone && (
                <li className="flex items-center gap-3">
                  <Phone size={20} className="shrink-0 text-gold" aria-hidden />
                  <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="hover:text-gold">{phone}</a>
                </li>
              )}
              {email && (
                <li className="flex items-center gap-3">
                  <Mail size={20} className="shrink-0 text-gold" aria-hidden />
                  <a href={`mailto:${email}`} className="break-all hover:text-gold">{email}</a>
                </li>
              )}
            </ul>
          )}
        </nav>
      )}
    </header>
  );
}
