"use client";
import { useActionState, useEffect, useRef, type FormEvent } from "react";
import {
  initialAuthResult,
  type AuthResult,
} from "../../modules/identity/validation";
export function AuthForm({
  action,
  mode,
  name = "",
  redirectTo,
}: {
  action: (previous: AuthResult, data: FormData) => Promise<AuthResult>;
  mode: "register" | "login" | "recover" | "password" | "profile";
  name?: string;
  redirectTo?: string;
}) {
  const [state, formAction, pending] = useActionState(
    action,
    initialAuthResult,
  );
  const locked = useRef(false),
    lastState = useRef(state);
  const feedback = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (lastState.current === state) return;
    lastState.current = state;
    locked.current = false;
    if (state.ok && redirectTo) {
      window.location.assign(redirectTo);
      return;
    }
    feedback.current?.focus();
  }, [state, redirectTo]);
  function submit(e: FormEvent<HTMLFormElement>) {
    if (locked.current) {
      e.preventDefault();
      return;
    }
    locked.current = true;
  }
  const titles = {
    register: "Crear cuenta",
    login: "Iniciar sesión",
    recover: "Enviar enlace",
    password: "Guardar contraseña",
    profile: "Guardar nombre",
  };
  return (
    <form action={formAction} onSubmit={submit} aria-busy={pending}>
      <fieldset disabled={pending}>
        {(mode === "register" || mode === "profile") && (
          <label className="field">
            Nombre
            <input
              name="name"
              defaultValue={name}
              autoComplete="name"
              required
              minLength={1}
              maxLength={80}
            />
          </label>
        )}
        {["register", "login", "recover"].includes(mode) && (
          <label className="field">
            Correo electrónico
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
            />
          </label>
        )}
        {["register", "login", "password"].includes(mode) && (
          <label className="field">
            {mode === "password" ? "Nueva contraseña" : "Contraseña"}
            <input
              name="password"
              type="password"
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              required
              minLength={mode === "login" ? 1 : 12}
              maxLength={128}
            />
          </label>
        )}
        {(mode === "register" || mode === "password") && (
          <>
            <label className="field">
              Repetir contraseña
              <input
                name="passwordConfirm"
                type="password"
                autoComplete="new-password"
                required
                minLength={12}
                maxLength={128}
              />
            </label>
            <p>Usa entre 12 y 128 caracteres. No compartas tu contraseña.</p>
          </>
        )}
        <button type="submit" className="button primary full">
          {pending ? "Procesando…" : titles[mode]}
        </button>
      </fieldset>
      {(state.error || state.message) && (
        <p
          ref={feedback}
          tabIndex={-1}
          role={state.error ? "alert" : "status"}
          className={state.error ? "notice error" : "notice"}
        >
          {state.error || state.message}
        </p>
      )}
    </form>
  );
}
