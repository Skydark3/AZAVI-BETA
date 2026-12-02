"use client";
import { DialogTitle } from "./DialogTitle";
import { useState, type FormEvent } from "react";
import { products, suppliers } from "../modules/catalog/data";
import { money } from "../modules/catalog/logic";
import type { Status, DemoRequest } from "../modules/requests/types";
import { Action, useStore } from "./StoreProvider";
import { Photo } from "./Catalog";
export function Cart() {
  const { state, setState } = useStore();
  if (!state.cart.length)
    return (
      <div className="empty">
        <span className="eyebrow">TUS EMPAQUES, EN UN SOLO LUGAR</span>
        <DialogTitle>Tu solicitud está por empezar.</DialogTitle>
        <p>Explora el catálogo y cotiza tu primer empaque.</p>
        <Action className="button primary" action="explore">
          Explorar empaques →
        </Action>
      </div>
    );
  return (
    <>
      <span className="eyebrow">TU PRÓXIMO PEDIDO</span>
      <DialogTitle>Mi solicitud de cotización</DialogTitle>
      <p>Agrupa tus empaques y revisa el estimado antes de continuar.</p>
      {state.cart.map((i) => {
        const p = products.find((p) => p.id === i.id)!;
        return (
          <div className="cart-row" key={i.key}>
            <Photo index={p.image} />
            <div>
              <h3>{p.name}</h3>
              <p>
                {suppliers.find((s) => s.id === p.supplier)?.name} · {i.finish}
              </p>
              <p>
                {i.qty} und. × {money(i.unit)}
              </p>
              {i.refName && (
                <p>Referencia elegida: {i.refName} (no guardada)</p>
              )}
              <button
                onClick={() =>
                  setState((s) => ({
                    ...s,
                    cart: s.cart.filter((x) => x.key !== i.key),
                  }))
                }
              >
                Eliminar
              </button>
            </div>
            <strong>{money(i.qty * i.unit)}</strong>
          </div>
        );
      })}
      <div className="cart-total">
        <span>Total estimado</span>
        <strong>
          {money(state.cart.reduce((s, i) => s + i.qty * i.unit, 0))}
        </strong>
      </div>
      <p className="notice">
        Demostración local. No se realizará un cobro ni se enviará esta
        solicitud a proveedores. Envío e impuestos no incluidos en el estimado.
      </p>
      <div className="modal-actions">
        <Action className="button primary" action="checkout">
          Continuar solicitud →
        </Action>
        <Action className="button subtle" action="explore">
          Seguir explorando
        </Action>
      </div>
    </>
  );
}
export function Checkout() {
  const { state, setState, setModal } = useStore();
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!state.cart.length) return;
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<
      string,
      string
    >;
    const order: DemoRequest = {
      id: "AZ-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
      date: new Date().toISOString(),
      items: state.cart.map((i) => ({ ...i })),
      customer: data,
      status: "Solicitada",
      total: state.cart.reduce((s, i) => s + i.qty * i.unit, 0),
    };
    setState((s) => ({ ...s, orders: [order, ...s.orders], cart: [] }));
    setModal({ kind: "success" });
  }
  return (
    <>
      <span className="eyebrow">ÚLTIMO PASO · DEMO</span>
      <DialogTitle>Completa tu solicitud</DialogTitle>
      <p>
        Usa datos de prueba. Esta solicitud se conserva únicamente en este
        navegador.
      </p>
      <form onSubmit={submit}>
        <div className="form-grid">
          <label className="field">
            Nombre
            <input
              name="name"
              required
              maxLength={80}
              defaultValue={state.profile?.name || ""}
              autoComplete="name"
            />
          </label>
          <label className="field">
            Correo
            <input
              name="email"
              type="email"
              required
              maxLength={150}
              defaultValue={state.profile?.email || ""}
              autoComplete="email"
            />
          </label>
          <label className="field">
            Celular
            <input
              name="phone"
              type="tel"
              pattern={"[0-9+ \\(\\)\\-]{7,20}"}
              required
              maxLength={20}
              autoComplete="tel"
            />
          </label>
          <label className="field">
            Distrito de entrega
            <input
              name="district"
              required
              maxLength={80}
              placeholder="Ej. Miraflores"
            />
          </label>
        </div>
        <label className="field">
          Detalles adicionales
          <textarea
            name="notes"
            maxLength={500}
            placeholder="Fecha deseada, acabado o indicaciones"
          />
        </label>
        <p className="notice">
          No se enviarán correos ni se creará un pedido real. Podrás revisar y
          simular el estado desde «Mis solicitudes» y el panel del proveedor.
        </p>
        <label className="field">
          <span>
            <input type="checkbox" required style={{ width: "auto" }} />{" "}
            Entiendo que es una simulación guardada en este navegador.
          </span>
        </label>
        <button className="button primary full">
          Guardar solicitud de demostración →
        </button>
      </form>
    </>
  );
}
export function Success() {
  const { state, storageError } = useStore();
  return (
    <>
      <div className="success-icon">✓</div>
      <span className="eyebrow">SOLICITUD DE DEMOSTRACIÓN</span>
      <DialogTitle>¡Tu solicitud está lista!</DialogTitle>
      <p>
        Referencia: <strong>{state.orders[0]?.id}</strong>
      </p>
      <p>
        {storageError
          ? "Disponible solo durante esta sesión; el navegador impidió guardarla."
          : "Guardada en este navegador."}{" "}
        No se ha enviado a ningún proveedor.
      </p>
      <p className="notice">
        En la plataforma final, el proveedor recibiría esta solicitud para
        confirmar el precio, la producción y la entrega.
      </p>
      <div className="modal-actions">
        <Action className="button primary" action="orders">
          Ver mis solicitudes →
        </Action>
        <Action className="button subtle" action="dashboard">
          Explorar panel proveedor
        </Action>
      </div>
    </>
  );
}
function OrderCard({
  order: o,
  seller,
}: {
  order: DemoRequest;
  seller: boolean;
}) {
  const { setState } = useStore();
  const next: Partial<Record<Status, [Status, string]>> = seller
    ? {
        Solicitada: ["Cotizada", "Simular cotización"],
        Aceptada: ["En producción", "Iniciar producción"],
        "En producción": ["Entregada", "Marcar entregada"],
      }
    : { Cotizada: ["Aceptada", "Aceptar cotización demo"] };
  const action = next[o.status];
  const messages: Record<Status, string> = {
    Solicitada: "Solicitud guardada; pendiente de cotización simulada.",
    Cotizada: "Cotización simulada disponible para aceptar.",
    Aceptada: "Aceptada en la demo; no implica un pago o compra.",
    "En producción": "Producción simulada en curso.",
    Entregada: "Entrega simulada completada.",
  };
  return (
    <article className="order">
      <div className="order-head">
        <h3>{o.id}</h3>
        <span className="status">{o.status}</span>
      </div>
      <p>
        {new Date(o.date).toLocaleDateString("es-PE", {
          timeZone: "America/Lima",
        })}{" "}
        · {o.customer.name} · {o.customer.district}
      </p>
      <ul>
        {o.items.map((i, index) => (
          <li key={`${i.key}-${index}`}>
            {products.find((p) => p.id === i.id)?.name} · {i.qty} und. ·{" "}
            {i.finish}
          </li>
        ))}
      </ul>
      <strong>{money(o.total)}</strong>
      <p className="small-text">{messages[o.status]}</p>
      {action && (
        <button
          className="quote-button"
          onClick={() =>
            setState((s) => ({
              ...s,
              orders: s.orders.map((x) =>
                x.id === o.id && x.status === o.status
                  ? { ...x, status: action[0] }
                  : x,
              ),
            }))
          }
        >
          {action[1]} →
        </button>
      )}
    </article>
  );
}
export function Requests({ seller = false }: { seller?: boolean }) {
  const { state } = useStore();
  const [tab, setTab] = useState("requests");
  return (
    <>
      <span className="eyebrow">
        {seller ? "VISTA DE DEMOSTRACIÓN" : "MI ESPACIO"}
      </span>
      <DialogTitle>
        {seller ? "Panel del proveedor" : "Mis solicitudes"}
      </DialogTitle>
      <p>
        {seller
          ? "Simula la recepción de solicitudes y los estados de un pedido."
          : "Simulaciones guardadas en este navegador. No son pedidos reales."}
      </p>
      {seller && (
        <>
          <p className="notice">
            Vista compartida de prueba, sin cuentas separadas. Muestra las
            solicitudes de todos los proveedores creadas en este navegador. No
            se envían comunicaciones.
          </p>
          <div className="dashboard-tabs">
            <button
              className={`chip ${tab === "requests" ? "selected" : ""}`}
              onClick={() => setTab("requests")}
            >
              Solicitudes ({state.orders.length})
            </button>
            <button
              className={`chip ${tab === "products" ? "selected" : ""}`}
              onClick={() => setTab("products")}
            >
              Catálogo de referencia
            </button>
          </div>
        </>
      )}
      {seller && tab === "products" ? (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Proveedor</th>
                  <th>Precio base</th>
                  <th>Mínimo</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{suppliers.find((s) => s.id === p.supplier)?.name}</td>
                    <td>{money(p.price)}</td>
                    <td>{p.min}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="small-text">
            Los productos reales se incorporarán al conectar la administración y
            base de datos de proveedores.
          </p>
        </>
      ) : state.orders.length ? (
        state.orders.map((o) => (
          <OrderCard key={o.id} order={o} seller={seller} />
        ))
      ) : (
        <div className="empty">
          <h3>
            {seller
              ? "Tu próxima oportunidad empieza en el catálogo."
              : "Aún no tienes solicitudes."}
          </h3>
          <p>Encuentra un empaque y crea tu primera cotización.</p>
          <Action className="button primary" action="explore">
            Explorar catálogo →
          </Action>
        </div>
      )}
      {!seller && state.orders.length > 0 && (
        <Action className="text-button" action="dashboard">
          Probar el panel del proveedor →
        </Action>
      )}
    </>
  );
}
