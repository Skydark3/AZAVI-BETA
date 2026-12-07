import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerSupabase } from "../../lib/supabase/server";
import { ensureProfile } from "../../lib/identity/profile";
import { PrivateSession } from "../../components/auth/PrivateSession";
import { AuthForm } from "../../components/auth/AuthForm";
import { Logo } from "../../components/Logo";
import { updateProfile } from "../auth/actions";
import "../../public/auth.css";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export default async function AccountPage() {
  let client: Awaited<ReturnType<typeof createServerSupabase>> | undefined,
    user,
    sessionError = "";
  try {
    client = await createServerSupabase();
    const result = await client.auth.getUser();
    if (result.error && result.error.name !== "AuthSessionMissingError")
      sessionError =
        "No se pudo verificar tu sesión. Revisa la conexión o vuelve a iniciar sesión.";
    user = result.data.user;
  } catch {
    sessionError =
      "No se pudo acceder a Supabase. Revisa la configuración y la conexión.";
  }
  if (sessionError || !client)
    return <AccountError message={sessionError || "Cuenta no disponible."} />;
  if (!user?.email_confirmed_at) redirect("/auth/ingresar?next=/cuenta");
  let profile,
    error = "";
  try {
    profile = await ensureProfile(client, user);
  } catch (e) {
    error = e instanceof Error ? e.message : "No se pudo cargar tu perfil.";
  }
  return (
    <main className="identity-shell">
      <Link href="/" className="logo" aria-label="AZAVI inicio">
        <Logo />
      </Link>
      <section className="identity-card">
        <PrivateSession userId={user.id}>
          <h1>Mi cuenta real</h1>
          <p>Correo verificado: {user.email}</p>
          {profile ? (
            <>
              <AuthForm
                action={updateProfile}
                mode="profile"
                name={profile.name}
              />
              <p className="small-text">
                Creado:{" "}
                {new Date(profile.created_at).toLocaleDateString("es-PE", {
                  timeZone: "America/Lima",
                })}
              </p>
            </>
          ) : (
            <p role="alert" className="notice error">
              {error} <a href="/cuenta">Volver a intentar</a>
            </p>
          )}
          <p>
            <Link href="/auth/actualizar-clave">Actualizar contraseña</Link>
          </p>
          <p className="notice">
            Tu perfil privado es real. Los productos, cotizaciones y solicitudes
            del catálogo siguen siendo demostraciones. Los datos demo no se
            importan a esta cuenta.
          </p>
        </PrivateSession>
      </section>
      <Link href="/">Volver al catálogo</Link>
    </main>
  );
}
function AccountError({ message }: { message: string }) {
  return (
    <main className="identity-shell">
      <section className="identity-card">
        <h1>Cuenta no disponible</h1>
        <p role="alert" className="notice error">
          {message}
        </p>
        <Link href="/auth/ingresar">Iniciar sesión</Link>
        <p>
          <Link href="/">Volver al catálogo</Link>
        </p>
      </section>
    </main>
  );
}
