import Link from "next/link";
import { register } from "../actions";
import { AuthForm } from "../../../components/auth/AuthForm";
export default function RegisterPage() {
  return (
    <>
      <h1>Crear tu cuenta</h1>
      <p>Regístrate y confirma tu correo para acceder a tu perfil privado.</p>
      <AuthForm action={register} mode="register" />
      <p>
        ¿Ya tienes cuenta? <Link href="/auth/ingresar">Inicia sesión</Link>
      </p>
    </>
  );
}
