"use client";

import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { getAuthBrowserClient } from "@/lib/supabase/auth-browser";

const MAX = 1600;

/** Réduit la photo (max 1600 px, JPEG) avant l'envoi : rapide sur mobile et sous la limite de 5 Mo. */
async function compress(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  return await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("compression"))), "image/jpeg", 0.85));
}

export function ImageUploader({ folder, multiple = false, label = "Ajouter une photo", onUploaded }: {
  folder: string;
  multiple?: boolean;
  label?: string;
  onUploaded: (urls: string[]) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    setError("");
    const db = getAuthBrowserClient();
    const urls: string[] = [];
    try {
      for (const f of files) {
        if (!f.type.startsWith("image/")) throw new Error("Fichier non image");
        const blob = await compress(f);
        const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
        const { error: err } = await db.storage.from("hotel-images").upload(path, blob, { contentType: "image/jpeg" });
        if (err) throw err;
        urls.push(db.storage.from("hotel-images").getPublicUrl(path).data.publicUrl);
      }
      onUploaded(urls);
    } catch {
      setError("Envoi impossible. Vérifiez la connexion et réessayez.");
      if (urls.length) onUploaded(urls);
    }
    setBusy(false);
  }

  return (
    <div>
      <input ref={ref} type="file" accept="image/*" multiple={multiple} onChange={onPick} className="hidden" />
      <button type="button" disabled={busy} onClick={() => ref.current?.click()} className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
        <ImagePlus className="size-4" /> {busy ? "Envoi en cours…" : label}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
