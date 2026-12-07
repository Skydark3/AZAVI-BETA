import { recoverPassword } from "../actions";
import { AuthForm } from "../../../components/auth/AuthForm";
export default function RecoverPage() {
  return (
    <>
      <h1>Recuperar contraseña</h1>
      <p>Te enviaremos un enlace al correo de tu cuenta.</p>
      <AuthForm action={recoverPassword} mode="recover" />
    </>
  );
}
