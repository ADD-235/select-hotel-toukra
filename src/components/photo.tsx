import Image from "next/image";
import { Camera } from "lucide-react";

/** Affiche une photo, ou un emplacement neutre quand la photo n'est pas encore fournie. */
export function Photo({
  src,
  alt,
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority = false,
  className = "",
}: {
  src?: string | null;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  if (!src) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-navy to-royal text-white/70 ${className}`}
        role="img"
        aria-label={`${alt} (photo à venir)`}
      >
        <Camera size={28} />
        <span className="text-xs uppercase tracking-widest">Photo à venir</span>
      </div>
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />;
}

export function DemoBadge({ className = "" }: { className?: string }) {
  return (
    <span className={`rounded-full bg-gold/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-navy ${className}`}>
      Données de démonstration
    </span>
  );
}

export function SectionTitle({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: string }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold">{eyebrow}</p>}
      <h2 className="font-display text-3xl font-semibold text-navy sm:text-4xl">{title}</h2>
      <div className="mx-auto mt-4 h-px w-16 bg-gold" />
      {intro && <p className="mt-4 text-ink/70">{intro}</p>}
    </div>
  );
}
