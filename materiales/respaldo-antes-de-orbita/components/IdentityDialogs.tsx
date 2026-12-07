"use client";
import { DialogTitle } from "./DialogTitle";
import { useState, type FormEvent } from "react";
import { Action, useStore } from "./StoreProvider";
export function Register({ role = "buyer" }: { role?: "buyer" | "supplier" }) {
  const { setState, setModal, toast } = useStore();
  const seller = role === "supplier";
  const [category, setCategory] = useState("Fabricante de cajas");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<
      string,
      string
    >;
    setState((s) => ({
      ...s,
      profile: { ...data, name: data.name, email: data.email, role },
    }));
    toast("Perfil de demostración creado.");
    setModal({ kind: seller ? "dashboard" : "account" });
  }
  return (
    <>
      <span className="eyebrow">EMPIEZA A EXPLORAR AZAVI</span>
      <DialogTitle>
        {seller
          ? "Tu empresa tiene un lugar aquí."
          : "El empaque ideal te está esperando."}
      </DialogTitle>
      <div className="role-switch">
        <Action
          className={`chip ${!seller ? "selected" : ""}`}
          action="register"
          role="buyer"
        >
          Soy emprendedor
        </Action>
        <Action
          className={`chip ${seller ? "selected" : ""}`}
          action="register"
          role="supplier"
        >
          Soy proveedor
        </Action>
      </div>
      <p className="notice">
        Perfil de prueba local. Usa datos ficticios: no se crea una cuenta real
        ni se envía información. No necesitas contraseña.
      </p>
      <form onSubmit={submit}>
        <div className="form-grid">
          <label className="field">
            {seller ? "Nombre de la empresa" : "Tu nombre"}
            <input name="name" required maxLength={80} />
          </label>
          <label className="field">
            Correo
            <input name="email" type="email" required maxLength={150} />
          </label>
          {seller ? (
            <>
              <label className="field">
                RUC de prueba (11 dígitos)
                <input
                  name="ruc"
                  inputMode="numeric"
                  pattern="[0-9]{11}"
                  maxLength={11}
                  required
                />
              </label>
              <label className="field">
                Ubicación
                <input
                  name="location"
                  placeholder="Distrito, ciudad"
                  required
                  maxLength={100}
                />
              </label>
            </>
          ) : (
            <>
              <label className="field">
                Nombre de tu emprendimiento
                <input name="business" required maxLength={100} />
              </label>
              <label className="field">
                Celular
                <input
                  name="phone"
                  type="tel"
                  pattern={"[0-9+ \\(\\)\\-]{7,20}"}
                  maxLength={20}
                  required
                />
              </label>
            </>
          )}
        </div>
        {seller && (
          <>
            <label className="field">
              Categoría
              <select
                name="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {[
                  "Fabricante de cajas",
                  "Fabricante de bolsas",
                  "Packaging completo",
                  "Otro",
                ].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            {category === "Otro" && (
              <label className="field">
                Especifica tu categoría
                <input name="otherCategory" maxLength={80} required />
              </label>
            )}
          </>
        )}
        <label className="field">
          <span>
            <input type="checkbox" required style={{ width: "auto" }} /> Acepto
            guardar este perfil de prueba en mi navegador.
          </span>
        </label>
        <button className="button primary full">
          Crear perfil de {seller ? "proveedor" : "emprendedor"} →
        </button>
      </form>
    </>
  );
}
export function Account() {
  const { state } = useStore();
  return (
    <>
      <span className="eyebrow">MI ESPACIO · DEMO LOCAL</span>
      <DialogTitle>Hola, {state.profile?.name}.</DialogTitle>
      <p>
        {state.profile?.email} ·{" "}
        {state.profile?.role === "supplier" ? "Proveedor" : "Emprendedor"}
      </p>
      <p className="notice">
        Este es un perfil de prueba, sin autenticación. Solo está disponible en
        este navegador.
      </p>
      <div className="modal-actions">
        <Action
          className="button primary"
          action={state.profile?.role === "supplier" ? "dashboard" : "orders"}
        >
          {state.profile?.role === "supplier"
            ? "Abrir panel proveedor"
            : "Mis solicitudes"}{" "}
          →
        </Action>
        <Action className="button subtle" action="logout">
          Cerrar perfil de prueba
        </Action>
      </div>
    </>
  );
}
