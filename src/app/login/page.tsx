import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
        <p className="text-center font-display text-3xl text-gold">SHT</p>
        <h1 className="mt-2 text-center font-display text-xl text-navy">Espace administration</h1>
        <p className="mt-1 text-center text-sm text-ink/60">Réservé au personnel de l&apos;hôtel.</p>
        <LoginForm />
      </div>
    </div>
  );
}
