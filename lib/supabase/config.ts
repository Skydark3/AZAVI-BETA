export function supabaseConfig() {
  // Direct references allow Next.js to substitute public variables in the browser bundle.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (
    !url ||
    !key ||
    !key.startsWith("sb_publishable_") ||
    /REPLACE|your-project/i.test(url + key)
  ) {
    throw new Error(
      "Supabase no está configurado. Revisa las variables públicas del entorno.",
    );
  }
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("La URL de Supabase no es válida.");
  }
  if (
    parsed.protocol !== "https:" &&
    !(
      parsed.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(parsed.hostname)
    )
  )
    throw new Error("La URL de Supabase requiere HTTPS.");
  return { url, key };
}
