const fcfa = new Intl.NumberFormat("fr-FR");

export function formatFCFA(amount: number): string {
  return `${fcfa.format(amount)} FCFA`;
}

/** Lien WhatsApp (wa.me) à partir d'un numéro au format libre. Retourne null si le numéro est vide. */
export function waLink(number: string | null | undefined, text?: string): string | null {
  const digits = (number ?? "").replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function telLink(number: string | null | undefined): string | null {
  const cleaned = (number ?? "").replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : null;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Valide des dates ?arrivee=&depart= venant de l'URL. */
export function parseStay(arrivee?: string, depart?: string, personnes?: string) {
  const guests = Math.max(1, Math.min(20, parseInt(personnes ?? "1", 10) || 1));
  if (!arrivee || !depart || !ISO_DATE.test(arrivee) || !ISO_DATE.test(depart) || depart <= arrivee) {
    return { valid: false as const, guests, arrivee: undefined, depart: undefined };
  }
  return { valid: true as const, guests, arrivee, depart };
}

export function nightsBetween(arrivee: string, depart: string): number {
  const a = Date.UTC(+arrivee.slice(0, 4), +arrivee.slice(5, 7) - 1, +arrivee.slice(8, 10));
  const d = Date.UTC(+depart.slice(0, 4), +depart.slice(5, 7) - 1, +depart.slice(8, 10));
  return Math.round((d - a) / 86_400_000);
}
