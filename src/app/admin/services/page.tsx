import { getServerClient } from "@/lib/supabase/server";
import { getRole } from "@/lib/admin";
import { AdminOnly } from "@/components/admin-only";
import { ServiceCard, type ServiceData } from "./service-card";

export const dynamic = "force-dynamic";

export default async function ServicesAdmin() {
  if ((await getRole()) !== "admin") return <AdminOnly />;
  const supabase = await getServerClient();
  const { data } = await supabase.from("services").select("id, name, description, image, sort_order, status").order("sort_order");
  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl text-navy">Services</h1>
      <p className="mt-1 text-sm text-ink/60">Restaurant, bar, night-club… Modifiez les textes et ajoutez la photo de chaque service.</p>
      <div className="mt-4 space-y-4">{((data ?? []) as ServiceData[]).map((s) => <ServiceCard key={s.id} s={s} />)}</div>
    </div>
  );
}
