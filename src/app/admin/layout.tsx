import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, CalendarCheck, BedDouble, Settings, UtensilsCrossed, Mail } from "lucide-react";
import { getServerClient } from "@/lib/supabase/server";
import { SignOutButton } from "@/components/sign-out-button";

export const metadata: Metadata = { title: "Administration", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/admin/reservations", label: "Réservations", icon: CalendarCheck },
  { href: "/admin/chambres", label: "Chambres", icon: BedDouble },
  { href: "/admin/services", label: "Services", icon: UtensilsCrossed },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/parametres", label: "Paramètres", icon: Settings },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await getServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("full_name, email, role, is_active").eq("id", auth.user.id).maybeSingle();

  // Deuxième verrou, côté serveur : compte actif obligatoire.
  if (!profile?.is_active) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-sand px-4">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow">
          <h1 className="font-display text-2xl text-navy">Compte en attente</h1>
          <p className="mt-3 text-sm text-ink/70">Votre compte n&apos;est pas encore activé. Un administrateur doit l&apos;autoriser.</p>
          <div className="mt-6 bg-navy rounded-lg"><SignOutButton /></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sand md:flex">
      <aside className="bg-navy text-white md:min-h-screen md:w-60 md:shrink-0">
        <div className="px-4 py-4">
          <p className="font-display text-2xl text-gold">SHT</p>
          <p className="mt-1 break-all text-xs text-white/60">{profile.full_name || profile.email} · {profile.role === "admin" ? "Administrateur" : "Personnel"}</p>
        </div>
        <nav className="flex flex-wrap gap-1 px-2 pb-2 md:flex-col md:pb-0">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/90 hover:bg-white/10">
              <Icon className="size-4" /> {label}
            </Link>
          ))}
        </nav>
        <div className="hidden px-2 pt-4 md:block"><SignOutButton /></div>
      </aside>
      <div className="min-w-0 flex-1 p-4 md:p-8">
        {children}
        <div className="mt-8 rounded-lg bg-navy md:hidden"><SignOutButton /></div>
      </div>
    </div>
  );
}
