"use client";

import { usePathname } from "next/navigation";

/** Affiche l'en-tête et le pied de page du site public, mais pas dans l'espace admin ni sur /login. */
export function SiteChrome({ header, footer, children }: { header: React.ReactNode; footer: React.ReactNode; children: React.ReactNode }) {
  const path = usePathname();
  const bare = path.startsWith("/admin") || path.startsWith("/login");
  return (
    <>
      {!bare && header}
      <main>{children}</main>
      {!bare && footer}
    </>
  );
}
