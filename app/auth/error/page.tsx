import Link from "next/link";
export default function AuthError() {
  return (
    <>
      <h1>No pudimos verificar el enlace</h1>
      <p>
        El enlace no es válido, ya se usó o venció. También puede haber un
        problema de conexión o configuración. No se ha autorizado el acceso.
      </p>
      <p>
        <Link href="/auth/recuperar">
          Solicitar otro enlace de recuperación
        </Link>
      </p>
      <Link href="/auth/ingresar">Volver a iniciar sesión</Link>
    </>
  );
}
