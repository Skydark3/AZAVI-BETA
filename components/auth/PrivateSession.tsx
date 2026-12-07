"use client";
import { useEffect, useState, type ReactNode } from "react";
import { createBrowserSupabase } from "../../lib/supabase/browser";
import { logout } from "../../app/auth/actions";
export function PrivateSession({
  userId,
  children,
}: {
  userId: string;
  children: ReactNode;
}) {
  const [hidden, setHidden] = useState(false),
    [pending, setPending] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    const client = createBrowserSupabase();
    const leave = () => {
      setHidden(true);
      window.location.replace("/auth/ingresar");
    };
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || (session && session.user.id !== userId))
        leave();
    });
    const check = () => {
      void client.auth
        .getUser()
        .then(({ data, error }) => {
          if (error || data.user?.id !== userId) leave();
        })
        .catch(leave);
    };
    check();
    window.addEventListener("pageshow", check);
    const visible = () => {
      if (document.visibilityState === "visible") check();
    };
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", visible);
    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("azavipack-private-session")
        : null;
    if (channel)
      channel.onmessage = (event) => {
        if (event.data === "signed-out") leave();
      };
    return () => {
      subscription.unsubscribe();
      window.removeEventListener("pageshow", check);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", visible);
      channel?.close();
    };
  }, [userId]);
  async function signOut() {
    if (pending) return;
    setPending(true);
    setHidden(true);
    setError("");
    const result = await logout();
    if (result.ok) {
      if (typeof BroadcastChannel !== "undefined") {
        const channel = new BroadcastChannel("azavipack-private-session");
        channel.postMessage("signed-out");
        channel.close();
      }
      window.location.replace("/auth/ingresar");
      return;
    }
    setError(result.error || "No se pudo cerrar la sesión.");
    setPending(false);
  }
  return (
    <>
      {!hidden && children}
      <button className="button dark" onClick={signOut} disabled={pending}>
        {pending ? "Cerrando sesión…" : "Cerrar sesión real"}
      </button>
      {error && (
        <p role="alert" className="notice error">
          {error} Los datos privados permanecerán ocultos en esta pantalla.
        </p>
      )}
    </>
  );
}
