/** Calendrier de disponibilité (2 mois). Les jours complets sont grisés. Composant serveur, sans JavaScript client. */
const MONTHS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
const DAYS = ["L", "M", "M", "J", "V", "S", "D"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function Month({ year, month, full, today }: { year: number; month: number; full: Set<string>; today: string }) {
  const first = new Date(Date.UTC(year, month, 1));
  const offset = (first.getUTCDay() + 6) % 7; // lundi = 0
  const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];

  return (
    <div>
      <p className="mb-2 text-center font-display text-lg text-navy">{MONTHS[month]} {year}</p>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {DAYS.map((d, i) => (
          <span key={i} className="py-1 font-semibold text-ink/50">{d}</span>
        ))}
        {cells.map((d, i) => {
          if (d === null) return <span key={i} />;
          const iso = `${year}-${pad(month + 1)}-${pad(d)}`;
          const past = iso < today;
          const isFull = full.has(iso);
          return (
            <span
              key={i}
              title={isFull ? "Complet" : past ? "Passé" : "Disponible"}
              className={`rounded py-1.5 ${isFull ? "bg-red-100 text-red-700 line-through" : past ? "text-ink/30" : "bg-emerald-50 text-emerald-800"}`}
            >
              {d}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function AvailabilityCalendar({ fullDates, today }: { fullDates: string[]; today: string }) {
  const full = new Set(fullDates);
  const y = +today.slice(0, 4);
  const m = +today.slice(5, 7) - 1;
  const next = new Date(Date.UTC(y, m + 1, 1));
  return (
    <div>
      <div className="grid gap-8 sm:grid-cols-2">
        <Month year={y} month={m} full={full} today={today} />
        <Month year={next.getUTCFullYear()} month={next.getUTCMonth()} full={full} today={today} />
      </div>
      <p className="mt-4 flex flex-wrap gap-4 text-xs text-ink/70">
        <span><span className="mr-1 inline-block h-3 w-3 rounded bg-emerald-50 ring-1 ring-emerald-200" />Disponible</span>
        <span><span className="mr-1 inline-block h-3 w-3 rounded bg-red-100" />Complet</span>
      </p>
    </div>
  );
}
