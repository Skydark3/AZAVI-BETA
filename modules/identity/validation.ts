export interface AuthResult {
  ok?: boolean;
  error?: string;
  message?: string;
}
export const initialAuthResult: AuthResult = {};
export function validEmail(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  );
}
export function validPassword(value: unknown): value is string {
  return typeof value === "string" && value.length >= 12 && value.length <= 128;
}
export function validName(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length >= 1 &&
    value.trim().length <= 80 &&
    !/[\u0000-\u001f\u007f]/.test(value)
  );
}
export function initialProfileName(metadata: unknown): string {
  if (
    metadata &&
    typeof metadata === "object" &&
    "name" in metadata &&
    validName(metadata.name)
  )
    return metadata.name.trim();
  return "Mi perfil";
}
// Only explicitly implemented destinations; no URL decoding or arbitrary external targets.
export function safeNext(value: unknown): "/cuenta" | "/auth/actualizar-clave" {
  return value === "/auth/actualizar-clave" ? value : "/cuenta";
}
export function authError(code?: string): string {
  if (code === "invalid_credentials")
    return "El correo o la contraseña no son correctos.";
  if (code === "email_not_confirmed")
    return "Confirma tu correo antes de iniciar sesión.";
  if (
    code === "over_email_send_rate_limit" ||
    code === "over_request_rate_limit"
  )
    return "Se alcanzó el límite de intentos. Espera unos minutos antes de volver a intentarlo.";
  if (code === "weak_password")
    return "La contraseña no cumple las condiciones de seguridad del servicio.";
  return "No se pudo completar la operación. Revisa los datos y vuelve a intentarlo. Si persiste, verifica la conexión y la configuración de Supabase.";
}
