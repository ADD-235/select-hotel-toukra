import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerClient } from "@/lib/supabase/server";
import { getRole } from "@/lib/admin";
import { AdminOnly } from "@/components/admin-only";
import { RoomForm, type RoomData } from "./room-form";
import { BlocksManager, type Block } from "./blocks-manager";

export const dynamic = "force-dynamic";

export default async function RoomEdit({ params }: { params: Promise<{ id: string }> }) {
  if ((await getRole()) !== "admin") return <AdminOnly />;
  const { id } = await params;
  const supabase = await getServerClient();

  let room: RoomData | null = null;
  let blocks: Block[] = [];
  if (id !== "nouvelle") {
    if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
    const { data } = await supabase.from("rooms").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    room = data as RoomData;
    const { data: b } = await supabase.from("room_blocks").select("id, start_date, end_date, units_blocked, reason").eq("room_id", id).order("start_date");
    blocks = (b ?? []) as Block[];
  }

  return (
    <div className="max-w-2xl">
      <Link href="/admin/chambres" className="text-sm text-royal underline">← Retour aux chambres</Link>
      <h1 className="mt-3 font-display text-3xl text-navy">{room ? room.name : "Nouvelle chambre"}</h1>
      <RoomForm room={room} />
      {room && <BlocksManager roomId={room.id} units={room.units} initial={blocks} />}
    </div>
  );
}
