import Link from "next/link";
import type { ReactNode } from "react";
import { supabaseConfig } from "../../lib/supabase/config";
import { Logo } from "../../components/Logo";
import "../../public/auth.css";
export const dynamic = "force-dynamic";
export default function AuthLayout({ children }: { children: ReactNode }) {
  let configurationError = "";
  try {
    supabaseConfig();
  } catch (e) {
    configurationError =
      e instanceof Error ? e.message : "Supabase no está configurado.";
  }
  return (
    <main className="identity-shell">
      <Link href="/" className="logo" aria-label="AZAVI inicio">
        <Logo />
      </Link>
      <section className="identity-card">
        {configurationError && (
          <p role="alert" className="notice error">
            {configurationError}
          </p>
        )}
        {children}
      </section>
      <p className="small-text">
        La cuenta es real. El catálogo, las cotizaciones y las solicitudes
        siguen siendo demostraciones locales.
      </p>
      <Link href="/">Volver al catálogo de demostración</Link>
    </main>
  );
}
