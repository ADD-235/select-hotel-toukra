import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-display text-6xl text-gold">404</p>
      <h1 className="mt-4 font-display text-3xl text-navy">Page introuvable</h1>
      <p className="mt-3 text-ink/70">La page que vous cherchez n&apos;existe pas ou a été déplacée.</p>
      <Link href="/" className="mt-8 inline-block rounded-full bg-royal px-7 py-3 font-semibold text-white">Retour à l&apos;accueil</Link>
    </div>
  );
}
