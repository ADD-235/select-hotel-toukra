import { getServerClient } from "@/lib/supabase/server";
import { MarkRead } from "./mark-read";

export const dynamic = "force-dynamic";

export default async function MessagesAdmin() {
  const supabase = await getServerClient();
  const { data } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(100);
  const rows = data ?? [];
  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl text-navy">Messages</h1>
      {rows.length === 0 && <p className="mt-4 text-sm text-ink/60">Aucun message reçu.</p>}
      <ul className="mt-4 space-y-3">
        {rows.map((m) => (
          <li key={m.id} className={`rounded-2xl bg-white p-4 shadow-sm ${m.is_read ? "" : "ring-2 ring-gold/50"}`}>
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold text-navy">{m.name}</p>
              <p className="text-xs text-ink/50">{new Date(m.created_at).toLocaleString("fr-FR")}</p>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm">{m.message}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
              <a className="text-royal underline" href={`tel:${m.phone}`}>{m.phone}</a>
              <a className="text-[#128C7E] underline" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${String(m.phone).replace(/\D/g, "")}`}>WhatsApp</a>
              {m.email && <a className="text-royal underline" href={`mailto:${m.email}`}>{m.email}</a>}
              {!m.is_read && <MarkRead id={m.id} />}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
