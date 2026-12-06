"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryImage } from "@/lib/types";

export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const [current, setCurrent] = useState<number | null>(null);

  const close = useCallback(() => setCurrent(null), []);
  const prev = useCallback(() => setCurrent((c) => (c === null ? c : (c - 1 + images.length) % images.length)), [images.length]);
  const next = useCallback(() => setCurrent((c) => (c === null ? c : (c + 1) % images.length)), [images.length]);

  useEffect(() => {
    if (current === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [current, close, prev, next]);

  if (images.length === 0) {
    return <p className="text-center text-ink/60">Les photos arrivent bientôt.</p>;
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {images.map((img, i) => (
          <li key={img.id} className="relative aspect-[4/3] overflow-hidden rounded-xl">
            <button type="button" onClick={() => setCurrent(i)} className="group relative block h-full w-full" aria-label={`Agrandir : ${img.caption ?? "photo"}`}>
              <Image
                src={img.url}
                alt={img.caption ?? "Photo de l'hôtel"}
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
                className="object-cover transition duration-300 group-hover:scale-105"
              />
              {img.caption && (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/80 to-transparent p-3 text-left text-xs text-white">
                  {img.caption}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {current !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true" aria-label="Visionneuse de photos" onClick={close}>
          <button type="button" onClick={close} className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white" aria-label="Fermer"><X size={24} /></button>
          {images.length > 1 && (
            <>
              <button type="button" onClick={(e) => { e.stopPropagation(); prev(); }} className="absolute left-2 rounded-full bg-white/10 p-2 text-white md:left-6" aria-label="Photo précédente"><ChevronLeft size={28} /></button>
              <button type="button" onClick={(e) => { e.stopPropagation(); next(); }} className="absolute right-2 rounded-full bg-white/10 p-2 text-white md:right-6" aria-label="Photo suivante"><ChevronRight size={28} /></button>
            </>
          )}
          <div className="relative h-[80vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <Image src={images[current].url} alt={images[current].caption ?? "Photo de l'hôtel"} fill sizes="100vw" className="object-contain" />
          </div>
          {images[current].caption && <p className="absolute bottom-4 text-sm text-white/90">{images[current].caption}</p>}
        </div>
      )}
    </>
  );
}
