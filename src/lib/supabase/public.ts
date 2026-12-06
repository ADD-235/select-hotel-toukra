import { createClient } from "@supabase/supabase-js";

/**
 * Client Supabase "public" (clé publique, rôle anon).
 * Utilisé côté serveur pour lire les données visibles par tous les visiteurs.
 * Retourne null si les variables d'environnement sont absentes.
 */
export function getPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
