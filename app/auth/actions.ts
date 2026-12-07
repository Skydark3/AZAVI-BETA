"use server";
import { revalidatePath } from "next/cache";
import { createServerSupabase } from "../../lib/supabase/server";
import { ensureProfile } from "../../lib/identity/profile";
import {
  authError,
  validEmail,
  validName,
  validPassword,
  type AuthResult,
} from "../../modules/identity/validation";
function field(data: FormData, key: string) {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
}
function callbackUrl(next: string) {
  const url = new URL(
    "/auth/callback",
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  );
  url.searchParams.set("next", next);
  return url.toString();
}
export async function register(
  _previous: AuthResult,
  data: FormData,
): Promise<AuthResult> {
  const email = field(data, "email").trim(),
    password = field(data, "password"),
    name = field(data, "name").trim();
  if (
    !validEmail(email) ||
    !validName(name) ||
    !validPassword(password) ||
    password !== field(data, "passwordConfirm")
  )
    return {
      error:
        "Revisa el nombre, el correo y las contraseñas. Usa entre 12 y 128 caracteres para la contraseña.",
    };
  try {
    const client = await createServerSupabase(true);
    const { data: result, error } = await client.auth.signUp({
      email,
      password,
      options: { data: { name }, emailRedirectTo: callbackUrl("/cuenta") },
    });
    if (error) return { error: authError(error.code) };
    if (result.session) await client.auth.signOut({ scope: "local" });
    return {
      ok: true,
      message:
        "Si el registro es válido, recibirás un correo para confirmar tu cuenta. Revisa también la carpeta de spam.",
    };
  } catch {
    return { error: authError() };
  }
}
export async function login(
  _previous: AuthResult,
  data: FormData,
): Promise<AuthResult> {
  const email = field(data, "email").trim(),
    password = field(data, "password");
  if (!validEmail(email) || !password || password.length > 128)
    return { error: "Escribe un correo válido y tu contraseña." };
  try {
    const client = await createServerSupabase(true);
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) return { error: authError(error.code) };
    const verified = await client.auth.getUser();
    if (verified.error || !verified.data.user?.email_confirmed_at) {
      await client.auth.signOut({ scope: "local" });
      return { error: "Confirma tu correo antes de iniciar sesión." };
    }
    return { ok: true };
  } catch {
    return { error: authError() };
  }
}
export async function recoverPassword(
  _previous: AuthResult,
  data: FormData,
): Promise<AuthResult> {
  const email = field(data, "email").trim();
  if (!validEmail(email)) return { error: "Escribe un correo válido." };
  try {
    const client = await createServerSupabase(true);
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: callbackUrl("/auth/actualizar-clave"),
    });
    if (error) return { error: authError(error.code) };
    return {
      ok: true,
      message:
        "Si existe una cuenta para ese correo, recibirás un enlace para actualizar la contraseña.",
    };
  } catch {
    return { error: authError() };
  }
}
export async function updatePassword(
  _previous: AuthResult,
  data: FormData,
): Promise<AuthResult> {
  const password = field(data, "password");
  if (!validPassword(password) || password !== field(data, "passwordConfirm"))
    return {
      error:
        "Las contraseñas deben coincidir y tener entre 12 y 128 caracteres.",
    };
  try {
    const client = await createServerSupabase(true),
      verified = await client.auth.getUser();
    if (verified.error || !verified.data.user?.email_confirmed_at)
      return {
        error:
          "La sesión no es válida. Solicita un nuevo enlace de recuperación.",
      };
    const { error } = await client.auth.updateUser({ password });
    if (error) return { error: authError(error.code) };
    revalidatePath("/cuenta");
    return {
      ok: true,
      message: "Contraseña actualizada. Ya puedes volver a tu cuenta.",
    };
  } catch {
    return { error: authError() };
  }
}
export async function updateProfile(
  _previous: AuthResult,
  data: FormData,
): Promise<AuthResult> {
  const name = field(data, "name").trim();
  if (!validName(name))
    return {
      error:
        "Escribe un nombre de 1 a 80 caracteres, sin caracteres de control.",
    };
  try {
    const client = await createServerSupabase(true),
      verified = await client.auth.getUser();
    if (verified.error || !verified.data.user?.email_confirmed_at)
      return { error: "Tu sesión venció. Vuelve a iniciar sesión." };
    await ensureProfile(client, verified.data.user);
    const result = await client
      .from("profiles")
      .update({ name })
      .eq("id", verified.data.user.id)
      .select("id")
      .single();
    if (result.error)
      return {
        error:
          "No se pudo guardar el perfil. Revisa la conexión y la migración de perfiles.",
      };
    revalidatePath("/cuenta");
    return { ok: true, message: "Nombre guardado." };
  } catch {
    return {
      error:
        "No se pudo guardar el perfil. Revisa la conexión y la migración de perfiles.",
    };
  }
}
export async function logout(): Promise<AuthResult> {
  try {
    const client = await createServerSupabase(true);
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error)
      return { error: "No se pudo cerrar la sesión. Vuelve a intentarlo." };
    revalidatePath("/cuenta");
    return { ok: true };
  } catch {
    return {
      error:
        "No se pudo cerrar la sesión. Revisa la conexión y vuelve a intentarlo.",
    };
  }
}
