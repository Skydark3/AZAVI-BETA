import { redirect } from "next/navigation";
import { createServerSupabase } from "../../../lib/supabase/server";
import { AuthForm } from "../../../components/auth/AuthForm";
import { updatePassword } from "../actions";
import Link from "next/link";
export default async function PasswordPage() {
  let verified = false;
  try {
    const client = await createServerSupabase();
    const { data, error } = await client.auth.getUser();
    verified = !error && !!data.user?.email_confirmed_at;
  } catch {
    /* Fail closed. */
  }
  if (!verified) redirect("/auth/error");
  return (
    <>
      <h1>Actualizar contraseña</h1>
      <AuthForm action={updatePassword} mode="password" />
      <Link href="/cuenta">Volver a mi cuenta</Link>
    </>
  );
}
