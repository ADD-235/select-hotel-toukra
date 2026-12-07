"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, ArrowDown, Trash2 } from "lucide-react";
import { getAuthBrowserClient } from "@/lib/supabase/auth-browser";
import { ImageUploader } from "@/components/image-uploader";

export type RoomData = {
  id: string; name: string; slug: string; description: string | null; price_per_night: number;
  capacity: number; units: number; amenities: string[] | null; images: { url: string; alt?: string }[] | null;
  status: "active" | "inactive" | "maintenance"; is_demo: boolean;
};

const slugify = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const field = "mt-1 w-full rounded-lg border border-navy/20 bg-white px-3 py-2.5 text-sm focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/30";

export function RoomForm({ room }: { room: RoomData | null }) {
  const router = useRouter();
  const [images, setImages] = useState(room?.images ?? []);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);

  function move(i: number, d: number) {
    const j = i + d;
    if (j < 0 || j >= images.length) return;
    const c = [...images];
    [c[i], c[j]] = [c[j], c[i]];
    setImages(c);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    const payload = {
      name,
      slug: slugify(String(f.get("slug") ?? "") || name),
      description: String(f.get("description") ?? "").trim() || null,
      price_per_night: Math.max(0, parseInt(String(f.get("price")), 10) || 0),
      capacity: Math.max(1, parseInt(String(f.get("capacity")), 10) || 1),
      units: Math.max(1, parseInt(String(f.get("units")), 10) || 1),
      amenities: String(f.get("amenities") ?? "").split("\n").map((x) => x.trim()).filter(Boolean),
      status: String(f.get("status")),
      images,
      ...(room?.is_demo && String(f.get("keepDemo")) !== "on" ? { is_demo: false } : {}),
      updated_at: new Date().toISOString(),
    };
    if (!payload.name) return setMsg({ ok: false, t: "Le nom est obligatoire." });
    setBusy(true);
    setMsg(null);
    const db = getAuthBrowserClient();
    const { error } = room ? await db.from("rooms").update(payload).eq("id", room.id) : await db.from("rooms").insert(payload);
    setBusy(false);
    if (error) return setMsg({ ok: false, t: error.message.includes("duplicate") ? "Ce nom/adresse existe déjà : changez le nom ou l'identifiant." : "Enregistrement impossible : " + error.message });
    if (!room) { router.replace("/admin/chambres"); router.refresh(); return; }
    setMsg({ ok: true, t: "Enregistré. Le site public est à jour." });
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-4 rounded-2xl bg-white p-5 shadow-sm">
      <label className="block text-sm font-medium text-navy">Nom
        <input name="name" required defaultValue={room?.name} className={field} />
      </label>
      <label className="block text-sm font-medium text-navy">Identifiant dans l&apos;adresse du site <span className="font-normal text-ink/50">(laisser vide = automatique)</span>
        <input name="slug" defaultValue={room?.slug} placeholder="chambre-simple" className={field} />
      </label>
      <label className="block text-sm font-medium text-navy">Description
        <textarea name="description" rows={4} defaultValue={room?.description ?? ""} className={field} />
      </label>
      <div className="grid grid-cols-3 gap-3">
        <label className="block text-sm font-medium text-navy">Prix / nuit (FCFA)
          <input name="price" type="number" min={0} step={500} required defaultValue={room?.price_per_night ?? 0} className={field} />
        </label>
        <label className="block text-sm font-medium text-navy">Personnes
          <input name="capacity" type="number" min={1} required defaultValue={room?.capacity ?? 2} className={field} />
        </label>
        <label className="block text-sm font-medium text-navy">Nb de chambres
          <input name="units" type="number" min={1} required defaultValue={room?.units ?? 1} className={field} />
        </label>
      </div>
      <label className="block text-sm font-medium text-navy">Équipements <span className="font-normal text-ink/50">(un par ligne)</span>
        <textarea name="amenities" rows={5} defaultValue={(room?.amenities ?? []).join("\n")} className={field} />
      </label>
      <label className="block text-sm font-medium text-navy">Statut
        <select name="status" defaultValue={room?.status ?? "active"} className={field}>
          <option value="active">Ouverte à la réservation</option>
          <option value="maintenance">En maintenance (masquée)</option>
          <option value="inactive">Fermée (masquée)</option>
        </select>
      </label>
      {room?.is_demo && (
        <label className="flex items-start gap-2 text-sm text-ink/80">
          <input type="checkbox" name="keepDemo" defaultChecked className="mt-1" />
          <span>Garder le badge « Données de démonstration ». Décochez quand les vrais prix et photos sont saisis.</span>
        </label>
      )}

      <div>
        <p className="text-sm font-medium text-navy">Photos <span className="font-normal text-ink/50">(la première est la photo principale)</span></p>
        <ul className="mt-2 space-y-2">
          {images.map((im, i) => (
            <li key={im.url} className="flex items-center gap-3 rounded-lg bg-sand p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={im.url} alt="" className="size-16 shrink-0 rounded object-cover" />
              <input value={im.alt ?? ""} onChange={(e) => setImages(images.map((x, k) => (k === i ? { ...x, alt: e.target.value } : x)))} placeholder="Description de la photo" className="min-w-0 flex-1 rounded border border-navy/20 px-2 py-1.5 text-sm" />
              <div className="flex shrink-0 gap-1">
                <button type="button" onClick={() => move(i, -1)} aria-label="Monter" className="rounded bg-white p-1.5"><ArrowUp className="size-4" /></button>
                <button type="button" onClick={() => move(i, 1)} aria-label="Descendre" className="rounded bg-white p-1.5"><ArrowDown className="size-4" /></button>
                <button type="button" onClick={() => setImages(images.filter((_, k) => k !== i))} aria-label="Retirer" className="rounded bg-white p-1.5 text-red-600"><Trash2 className="size-4" /></button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-3">
          <ImageUploader folder="rooms" multiple label="Ajouter des photos" onUploaded={(urls) => setImages((cur) => [...cur, ...urls.map((url) => ({ url, alt: name0(room) }))])} />
        </div>
        <p className="mt-2 text-xs text-ink/60">Pensez à cliquer sur « Enregistrer » après avoir ajouté ou réordonné les photos.</p>
      </div>

      {msg && <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.t}</p>}
      <button disabled={busy} className="w-full rounded-full bg-royal px-6 py-3 font-semibold text-white disabled:opacity-60">{busy ? "Enregistrement…" : "Enregistrer"}</button>
    </form>
  );
}

function name0(r: RoomData | null) { return r?.name ?? ""; }
