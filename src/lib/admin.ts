import { getServerClient } from "@/lib/supabase/server";

export async function getRole(): Promise<"admin" | "staff" | null> {
  const supabase = await getServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data } = await supabase.from("profiles").select("role, is_active").eq("id", auth.user.id).maybeSingle();
  if (!data?.is_active) return null;
  return data.role as "admin" | "staff";
}

export function slugify(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
