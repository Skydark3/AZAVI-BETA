import Link from "next/link";
import { login } from "../actions";
import { AuthForm } from "../../../components/auth/AuthForm";
import { safeNext } from "../../../modules/identity/validation";
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return (
    <>
      <h1>Iniciar sesión</h1>
      <p>Accede a tu cuenta real de AZAVIPACK.</p>
      <AuthForm
        action={login}
        mode="login"
        redirectTo={safeNext(params.next)}
      />
      <p>
        <Link href="/auth/recuperar">Olvidé mi contraseña</Link>
      </p>
      <p>
        <Link href="/auth/registro">Crear cuenta</Link>
      </p>
    </>
  );
}
