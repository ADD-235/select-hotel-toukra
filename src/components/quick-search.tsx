"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";

export function QuickSearch() {
  const router = useRouter();
  const [today, setToday] = useState("");
  const [arrivee, setArrivee] = useState("");
  const [depart, setDepart] = useState("");
  const [personnes, setPersonnes] = useState("2");
  const [error, setError] = useState("");

  useEffect(() => {
    // Date du jour à N'Djamena (UTC+1)
    const d = new Date(Date.now() + 60 * 60 * 1000);
    setToday(d.toISOString().slice(0, 10));
  }, []);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!arrivee || !depart) return setError("Choisissez vos dates d'arrivée et de départ.");
    if (depart <= arrivee) return setError("La date de départ doit être après la date d'arrivée.");
    setError("");
    router.push(`/chambres?arrivee=${arrivee}&depart=${depart}&personnes=${personnes}`);
  }

  const field = "w-full rounded-lg border border-navy/20 bg-white px-3 py-2.5 text-sm text-ink focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/30";

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-gold/30 bg-white p-5 shadow-xl" aria-label="Recherche rapide">
      <div className="grid gap-4 md:grid-cols-4 md:items-end">
        <label className="block text-sm font-medium text-navy">
          Date d&apos;arrivée
          <input type="date" className={`mt-1 ${field}`} min={today} value={arrivee} onChange={(e) => setArrivee(e.target.value)} required />
        </label>
        <label className="block text-sm font-medium text-navy">
          Date de départ
          <input type="date" className={`mt-1 ${field}`} min={arrivee || today} value={depart} onChange={(e) => setDepart(e.target.value)} required />
        </label>
        <label className="block text-sm font-medium text-navy">
          Personnes
          <select className={`mt-1 ${field}`} value={personnes} onChange={(e) => setPersonnes(e.target.value)}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>{n} personne{n > 1 ? "s" : ""}</option>
            ))}
          </select>
        </label>
        <button type="submit" className="flex items-center justify-center gap-2 rounded-full bg-royal px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110">
          <Search size={16} /> Rechercher une chambre
        </button>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
    </form>
  );
}
