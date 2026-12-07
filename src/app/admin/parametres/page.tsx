import { getServerClient } from "@/lib/supabase/server";
import { getRole } from "@/lib/admin";
import { AdminOnly } from "@/components/admin-only";
import { SettingsForm, type SettingsData } from "./settings-form";

export const dynamic = "force-dynamic";

export default async function SettingsAdmin() {
  if ((await getRole()) !== "admin") return <AdminOnly />;
  const supabase = await getServerClient();
  const { data } = await supabase.from("hotel_settings").select("*").eq("id", 1).maybeSingle();
  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl text-navy">Paramètres de l&apos;hôtel</h1>
      <p className="mt-1 text-sm text-ink/60">Ces informations apparaissent sur le site public (en-tête, pied de page, contact, conditions).</p>
      <SettingsForm s={(data ?? { hotel_name: "Select Hôtel Toukra" }) as SettingsData} />
    </div>
  );
}
