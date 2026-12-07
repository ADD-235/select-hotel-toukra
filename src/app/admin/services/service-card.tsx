"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getAuthBrowserClient } from "@/lib/supabase/auth-browser";
import { ImageUploader } from "@/components/image-uploader";

export type ServiceData = { id: string; name: string; description: string | null; image: string | null; sort_order: number; status: "active" | "inactive" };
const field = "mt-1 w-full rounded-lg border border-navy/20 bg-white px-3 py-2 text-sm";

export function ServiceCard({ s }: { s: ServiceData }) {
  const router = useRouter();
  const [image, setImage] = useState(s.image);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setMsg(null);
    const { error } = await getAuthBrowserClient().from("services").update({
      name: String(f.get("name") ?? "").trim() || s.name,
      description: String(f.get("description") ?? "").trim() || null,
      status: String(f.get("status")),
      sort_order: parseInt(String(f.get("order")), 10) || 0,
      image,
    }).eq("id", s.id);
    setBusy(false);
    setMsg(error ? { ok: false, t: "Échec : " + error.message } : { ok: true, t: "Enregistré." });
    if (!error) router.refresh();
  }

  return (
    <form onSubmit={save} className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="flex gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {image ? <img src={image} alt="" className="size-24 shrink-0 rounded-lg object-cover" /> : <div className="flex size-24 shrink-0 items-center justify-center rounded-lg bg-navy/10 text-center text-xs text-ink/50">Pas de photo</div>}
        <div className="min-w-0 flex-1 space-y-2">
          <ImageUploader folder="services" label={image ? "Changer la photo" : "Ajouter une photo"} onUploaded={(u) => setImage(u[0])} />
          {image && <button type="button" onClick={() => setImage(null)} className="block text-xs text-red-600 underline">Retirer la photo</button>}
        </div>
      </div>
      <label className="mt-3 block text-sm font-medium text-navy">Nom<input name="name" defaultValue={s.name} className={field} /></label>
      <label className="mt-3 block text-sm font-medium text-navy">Description<textarea name="description" rows={3} defaultValue={s.description ?? ""} className={field} /></label>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <label className="text-sm font-medium text-navy">Statut
          <select name="status" defaultValue={s.status} className={field}><option value="active">Affiché</option><option value="inactive">Masqué</option></select>
        </label>
        <label className="text-sm font-medium text-navy">Ordre<input name="order" type="number" defaultValue={s.sort_order} className={field} /></label>
      </div>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`mt-3 text-sm ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.t}</p>}
      <button disabled={busy} className="mt-4 w-full rounded-full bg-royal px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Enregistrement…" : "Enregistrer"}</button>
    </form>
  );
}
