"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getServerClient } from "@/lib/supabase/server";
import type { Status } from "@/lib/reservations";

const VALID: Status[] = ["confirmed", "rejected", "cancelled", "completed"];

export async function changeStatus(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const to = String(formData.get("to") ?? "") as Status;
  if (!id || !VALID.includes(to)) redirect("/admin/reservations");

  const supabase = await getServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");

  const { error } = await supabase.from("reservations").update({ status: to }).eq("id", id);
  revalidatePath("/admin", "layout");

  if (error) {
    const msg = error.message.includes("ROOM_UNAVAILABLE")
      ? "Cette chambre n'a plus d'unité libre sur ces dates : confirmation impossible."
      : error.message.includes("INVALID_STATUS_TRANSITION")
        ? "Ce changement de statut n'est pas autorisé."
        : "Action impossible. Réessayez.";
    redirect(`/admin/reservations/${id}?err=${encodeURIComponent(msg)}`);
  }
  redirect(`/admin/reservations/${id}?ok=1`);
}
