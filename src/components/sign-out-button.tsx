"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { getAuthBrowserClient } from "@/lib/supabase/auth-browser";

export function SignOutButton() {
  const router = useRouter();
  async function out() {
    await getAuthBrowserClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  }
  return (
    <button onClick={out} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/80 hover:bg-white/10">
      <LogOut className="size-4" /> Se déconnecter
    </button>
  );
}
