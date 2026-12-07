"use client";

import { useRouter } from "next/navigation";
import { getAuthBrowserClient } from "@/lib/supabase/auth-browser";

export function MarkRead({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button onClick={async () => { await getAuthBrowserClient().from("contact_messages").update({ is_read: true }).eq("id", id); router.refresh(); }} className="rounded-full bg-navy px-3 py-1 text-xs font-semibold text-white">
      Marquer comme lu
    </button>
  );
}
