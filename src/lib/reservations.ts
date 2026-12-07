export type Status = "pending" | "confirmed" | "rejected" | "cancelled" | "completed";

export const STATUS_UI: Record<Status, { label: string; cls: string }> = {
  pending: { label: "En attente", cls: "bg-amber-100 text-amber-800" },
  confirmed: { label: "Confirmée", cls: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "Refusée", cls: "bg-red-100 text-red-800" },
  cancelled: { label: "Annulée", cls: "bg-gray-200 text-gray-700" },
  completed: { label: "Terminée", cls: "bg-blue-100 text-blue-800" },
};

/** Transitions autorisées (identiques à la règle côté base de données). */
export const NEXT: Record<Status, { to: Status; label: string; tone: "ok" | "danger" | "neutral" }[]> = {
  pending: [
    { to: "confirmed", label: "Confirmer", tone: "ok" },
    { to: "rejected", label: "Refuser", tone: "danger" },
    { to: "cancelled", label: "Annuler", tone: "neutral" },
  ],
  confirmed: [
    { to: "completed", label: "Marquer terminée", tone: "ok" },
    { to: "cancelled", label: "Annuler", tone: "danger" },
  ],
  rejected: [],
  cancelled: [],
  completed: [],
};

export type ReservationRow = {
  id: string;
  reservation_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  room_id: string;
  check_in: string;
  check_out: string;
  guests: number;
  special_requests: string | null;
  total_price: number;
  status: Status;
  source: string;
  is_demo: boolean;
  created_at: string;
  rooms: { name: string } | null;
};

export function waNumber(phone: string) {
  return phone.replace(/\D/g, "");
}
