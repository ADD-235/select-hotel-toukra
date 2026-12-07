import { ImageResponse } from "next/og";
import { getSettings } from "@/lib/data";

export const alt = "Select Hôtel Toukra, N'Djamena";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 3600;

/** Image de partage (WhatsApp, Facebook…) générée : légère, nette et sans filigrane. */
export default async function Image() {
  const s = await getSettings();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#2a2118,#6b4a14)", color: "#fff", padding: 60, textAlign: "center" }}>
        <div style={{ fontSize: 40, letterSpacing: 8, color: "#c9a44c", textTransform: "uppercase" }}>N&apos;Djamena · Toukra</div>
        <div style={{ fontSize: 92, fontWeight: 700, marginTop: 24, color: "#c9a44c" }}>{s.hotel_name}</div>
        {s.slogan && <div style={{ fontSize: 40, marginTop: 28, opacity: 0.92, fontStyle: "italic" }}>{s.slogan}</div>}
        <div style={{ fontSize: 30, marginTop: 56, opacity: 0.8 }}>Chambres · Restaurant · Bar · Jardin · Night-club · Événements</div>
      </div>
    ),
    size,
  );
}
