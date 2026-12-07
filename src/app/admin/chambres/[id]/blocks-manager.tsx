"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { getAuthBrowserClient } from "@/lib/supabase/auth-browser";

export type Block = { id: string; start_date: string; end_date: string; units_blocked: number; reason: string | null };
const fmt = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
const field = "mt-1 w-full rounded-lg border border-navy/20 bg-white px-3 py-2 text-sm";

export function BlocksManager({ roomId, units, initial }: { roomId: string; units: number; initial: Block[] }) {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const start = String(f.get("start")), end = String(f.get("end"));
    if (!start || !end || end <= start) return setErr("La date de fin doit être après la date de début.");
    setBusy(true); setErr("");
    const { error } = await getAuthBrowserClient().from("room_blocks").insert({
      room_id: roomId, start_date: start, end_date: end,
      units_blocked: Math.min(units, Math.max(1, parseInt(String(f.get("n")), 10) || 1)),
      reason: String(f.get("reason") ?? "").trim() || null,
    });
    setBusy(false);
    if (error) return setErr("Impossible d'ajouter le blocage : " + error.message);
    form.reset();
    router.refresh();
  }

  async function remove(id: string) {
    await getAuthBrowserClient().from("room_blocks").delete().eq("id", id);
    router.refresh();
  }

  return (
    <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="font-display text-xl text-navy">Dates indisponibles</h2>
      <p className="mt-1 text-sm text-ink/60">Bloquez des chambres (travaux, événement privé…). Elles ne seront plus proposées sur ces dates.</p>
      <ul className="mt-3 space-y-2">
        {initial.length === 0 && <li className="text-sm text-ink/60">Aucun blocage.</li>}
        {initial.map((b) => (
          <li key={b.id} className="flex items-center justify-between gap-2 rounded-lg bg-sand p-3 text-sm">
            <span>{fmt(b.start_date)} → {fmt(b.end_date)} · {b.units_blocked} ch.{b.reason ? ` · ${b.reason}` : ""}</span>
            <button onClick={() => remove(b.id)} aria-label="Supprimer" className="text-red-600"><Trash2 className="size-4" /></button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="mt-4 grid grid-cols-2 gap-3">
        <label className="text-sm font-medium text-navy">Première nuit bloquée<input name="start" type="date" required className={field} /></label>
        <label className="text-sm font-medium text-navy">Libre à partir du<input name="end" type="date" required className={field} /></label>
        <label className="text-sm font-medium text-navy">Nb de chambres<input name="n" type="number" min={1} max={units} defaultValue={1} className={field} /></label>
        <label className="text-sm font-medium text-navy">Motif (facultatif)<input name="reason" className={field} /></label>
        {err && <p role="alert" className="col-span-2 text-sm text-red-600">{err}</p>}
        <button disabled={busy} className="col-span-2 rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">Bloquer ces dates</button>
      </form>
    </div>
  );
}
