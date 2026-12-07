export type Datum = { label: string; value: number; display?: string; highlight?: boolean };

/** Histogramme vertical en HTML/CSS (aucune dépendance, lisible sur mobile). */
export function Columns({ data, barClass = "bg-royal", highlightClass = "bg-gold", title, fixedMax }: { data: Datum[]; barClass?: string; highlightClass?: string; title: string; fixedMax?: number }) {
  const max = fixedMax ?? Math.max(1, ...data.map((d) => d.value));
  return (
    <figure aria-label={title}>
      <div className="flex h-44 items-end gap-1.5 sm:gap-2">
        {data.map((d) => (
          <div key={d.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
            <span className="mb-1 text-[10px] font-semibold text-navy sm:text-xs">{d.value > 0 ? d.display ?? d.value : ""}</span>
            <div
              className={`w-full rounded-t-md ${d.highlight ? highlightClass : barClass}`}
              style={{ height: d.value > 0 ? `${Math.max(3, (d.value / max) * 100)}%` : "2px", opacity: d.value > 0 ? 1 : 0.25 }}
              title={`${d.label} : ${d.display ?? d.value}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1.5 sm:gap-2">
        {data.map((d) => <span key={d.label} className="min-w-0 flex-1 truncate text-center text-[10px] text-ink/60 sm:text-xs">{d.label}</span>)}
      </div>
    </figure>
  );
}

export type Bar = { label: string; value: number; color: string };

/** Barres horizontales (répartition). */
export function HBars({ data, title }: { data: Bar[]; title: string }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul aria-label={title} className="space-y-3">
      {data.map((d) => (
        <li key={d.label}>
          <div className="flex justify-between text-sm"><span className="text-ink/80">{d.label}</span><span className="font-semibold text-navy">{d.value}{total > 0 ? ` · ${Math.round((d.value / total) * 100)} %` : ""}</span></div>
          <div className="mt-1 h-2.5 w-full rounded-full bg-navy/10">
            <div className="h-2.5 rounded-full" style={{ width: `${(d.value / max) * 100}%`, background: d.color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
