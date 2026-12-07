import "server-only";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { initialProfileName } from "../../modules/identity/validation";
export interface PrivateProfile {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}
export async function ensureProfile(
  client: SupabaseClient,
  user: User,
): Promise<PrivateProfile> {
  const existing = await client
    .from("profiles")
    .select("id,name,created_at,updated_at")
    .eq("id", user.id)
    .maybeSingle();
  if (existing.error)
    throw new Error(
      "No se pudo cargar tu perfil. Verifica que la migración de perfiles esté aplicada.",
    );
  if (existing.data) return existing.data as PrivateProfile;
  // Recoverable, idempotent lazy creation after server-verified identity. No auth trigger.
  const created = await client
    .from("profiles")
    .upsert(
      { id: user.id, name: initialProfileName(user.user_metadata) },
      { onConflict: "id", ignoreDuplicates: true },
    );
  if (created.error)
    throw new Error(
      "No se pudo crear tu perfil. Puedes volver a intentarlo sin duplicarlo.",
    );
  const result = await client
    .from("profiles")
    .select("id,name,created_at,updated_at")
    .eq("id", user.id)
    .single();
  if (result.error)
    throw new Error("No se pudo recuperar tu perfil. Vuelve a intentarlo.");
  return result.data as PrivateProfile;
}
