import { Music, Presentation, TreePalm, UtensilsCrossed, Wine, type LucideIcon } from "lucide-react";

export const SERVICE_ICONS: Record<string, LucideIcon> = {
  restaurant: UtensilsCrossed,
  bar: Wine,
  jardin: TreePalm,
  "night-club": Music,
  evenements: Presentation,
};
