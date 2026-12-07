"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowDown } from "lucide-react";

export type Slide = { src: string; alt: string };

/** Grande image plein écran qui défile seule, flèche vers la suite et barre RÉSERVER. */
export function HeroCarousel({ slides, interval = 5500, nextId }: { slides: Slide[]; interval?: number; nextId: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = useCallback((i: number) => setIndex((i + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), interval);
    return () => clearInterval(t);
  }, [paused, slides.length, interval]);

  return (
    <section
      aria-roledescription="carrousel"
      aria-label="Photos de l'hôtel"
      className="relative isolate h-[calc(100svh-4rem)] min-h-[520px] w-full overflow-hidden bg-navy"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((s, i) => (
        <div key={s.src} className={`absolute inset-0 transition-opacity duration-1000 ${i === index ? "opacity-100" : "opacity-0"}`} aria-hidden={i !== index}>
          <Image src={s.src} alt={s.alt} fill priority={i === 0} sizes="100vw" className="object-cover" />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/45" />

      <div className="absolute inset-x-0 bottom-24 flex flex-col items-center gap-4">
        <div className="flex gap-3" role="tablist" aria-label="Choisir une photo">
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Photo ${i + 1} sur ${slides.length}`}
              onClick={() => go(i)}
              className={`size-3 rounded-full border border-white/80 transition ${i === index ? "bg-white" : "bg-white/20 hover:bg-white/60"}`}
            />
          ))}
        </div>
        <a href={`#${nextId}`} aria-label="Découvrir l'hôtel" className="rounded-full p-2 text-white drop-shadow-lg">
          <ArrowDown size={44} strokeWidth={1.5} className="animate-bounce motion-reduce:animate-none" />
        </a>
      </div>

      <Link
        href="/reservation"
        className="absolute inset-x-0 bottom-0 bg-royal py-5 text-center font-display text-2xl uppercase tracking-[0.15em] text-white transition hover:brightness-110 sm:text-3xl"
      >
        Réserver
      </Link>
    </section>
  );
}
