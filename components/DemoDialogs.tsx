"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { products, suppliers, type Product } from "../modules/catalog/data";
import { money } from "../modules/catalog/logic";
import { Action, useStore } from "./StoreProvider";
import { QuoteForm } from "./QuoteForm";
import { Cart, Checkout, Success, Requests } from "./RequestDialogs";
import { Register, Account } from "./IdentityDialogs";
import { DialogTitle } from "./DialogTitle";
function SupplierDetail({ id }: { id: number }) {
  const { setModal, setFilters } = useStore();
  const s = suppliers.find((s) => s.id === id)!;
  return (
    <>
      <span className="tag">Proveedor de demostración</span>
      <DialogTitle>{s.name}</DialogTitle>
      <p>{s.specialty}</p>
      <dl className="details">
        {[
          ["Ubicación", s.location],
          ["Fabricación estimada", s.days],
          ["Pedido mínimo", `Desde ${s.min} unidades`],
          ["Valoraciones", "Sin reseñas reales en la demo"],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="notice">
        Este perfil es ilustrativo. Los datos comerciales se validarán al
        incorporar proveedores reales.
      </p>
      <button
        className="button primary"
        onClick={() => {
          setFilters((f) => ({
            ...f,
            supplier: id,
            category: "all",
            filter: "all",
            search: "",
          }));
          setModal(null);
          document.getElementById("catalogo")?.scrollIntoView();
        }}
      >
        Explorar sus empaques →
      </button>
    </>
  );
}
function Compare() {
  const { compare, setModal } = useStore();
  const list = products.filter((p) => compare.includes(p.id));
  const rows: [string, (p: Product) => ReactNode][] = [
    ["Proveedor", (p) => suppliers.find((s) => s.id === p.supplier)?.name],
    ["Precio base / und.", (p) => money(p.price)],
    ["Pedido mínimo", (p) => `${p.min} unidades`],
    ["Fabricación", (p) => p.days],
    ["Material", (p) => p.material],
    ["Medidas", (p) => p.size],
    ["Personalización", (p) => (p.custom ? "Disponible" : "No disponible")],
  ];
  return (
    <>
      <span className="eyebrow">ELIGE CON MÁS INFORMACIÓN</span>
      <DialogTitle>Compara tus opciones</DialogTitle>
      <p>
        Datos de demostración. Los precios base corresponden a cada producto,
        sin personalización ni envío.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Empaque</th>
              {list.map((p) => (
                <th key={p.id}>{p.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, render]) => (
              <tr key={label}>
                <td>{label}</td>
                {list.map((p) => (
                  <td key={p.id}>{render(p)}</td>
                ))}
              </tr>
            ))}
            <tr>
              <td>Tu siguiente paso</td>
              {list.map((p) => (
                <td key={p.id}>
                  <button
                    className="quote-button"
                    onClick={() => setModal({ kind: "product", id: p.id })}
                  >
                    Cotizar →
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
function Privacy() {
  return (
    <>
      <DialogTitle>Privacidad de esta demostración</DialogTitle>
      <p>
        Los favoritos, el carrito, el perfil de prueba y las solicitudes se
        guardan mediante el almacenamiento local de este navegador. Cualquier
        persona que utilice el mismo navegador puede acceder a ellos.
      </p>
      <p>
        No se crean cuentas con contraseña, no se procesan pagos, no se envían
        correos y no se transmiten solicitudes a proveedores. Las imágenes de
        referencia se muestran temporalmente y no se conservan.
      </p>
      <p>
        Usa datos ficticios. Las tipografías y las imágenes de empaques están
        alojadas con el sitio. El botón de WhatsApp abre WhatsApp con un mensaje
        que tú decides enviar.
      </p>
      <Action className="button primary" action="clear-data">
        Eliminar mis datos de demostración
      </Action>
    </>
  );
}
export function DemoDialogs() {
  const { modal, setModal, ready } = useStore();
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const screenKey = modal ? `${modal.kind}-${modal.id}-${modal.role}` : null;
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (screenKey) {
      if (!dialog.open) {
        opener.current = document.activeElement as HTMLElement;
        dialog.showModal();
      }
      dialog.scrollTop = 0;
      if (ready)
        dialog
          .querySelector<HTMLElement>("#demo-dialog-title")
          ?.focus({ preventScroll: true });
    } else if (dialog.open) {
      dialog.close();
      const target = opener.current;
      if (
        target?.isConnected &&
        !target.matches(":disabled,[hidden]") &&
        target.getClientRects().length
      ) {
        target.focus();
      } else {
        document.querySelector<HTMLInputElement>(".search input")?.focus();
      }
    }
  }, [screenKey, ready]);
  let content: ReactNode = null;
  if (modal) {
    switch (modal.kind) {
      case "product": {
        const p = products.find((p) => p.id === modal.id);
        content = p ? <QuoteForm p={p} /> : null;
        break;
      }
      case "supplier":
        content = <SupplierDetail id={modal.id!} />;
        break;
      case "compare":
        content = <Compare />;
        break;
      case "cart":
        content = <Cart />;
        break;
      case "checkout":
        content = <Checkout />;
        break;
      case "success":
        content = <Success />;
        break;
      case "orders":
        content = <Requests />;
        break;
      case "dashboard":
        content = <Requests seller />;
        break;
      case "register":
        content = <Register role={modal.role} />;
        break;
      case "account":
        content = <Account />;
        break;
      case "privacy":
        content = <Privacy />;
        break;
      case "clear-data":
        content = (
          <>
            <DialogTitle>¿Eliminar los datos de esta demo?</DialogTitle>
            <p>
              Se borrarán el perfil local, los favoritos, las solicitudes y el
              carrito de este navegador.
            </p>
            <div className="modal-actions">
              <Action className="button primary" action="confirm-clear">
                Sí, eliminar datos locales
              </Action>
              <Action className="button subtle" action="close">
                Cancelar
              </Action>
            </div>
          </>
        );
    }
  }
  return (
    <dialog
      id="modal"
      ref={ref}
      data-lenis-prevent
      aria-labelledby="demo-dialog-title"
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const controls = Array.from(
          e.currentTarget.querySelectorAll<HTMLElement>(
            "a[href],button,input,select,textarea,[tabindex]",
          ),
        ).filter(
          (el) =>
            el.tabIndex >= 0 &&
            !el.matches(":disabled,[hidden]") &&
            el.getClientRects().length > 0,
        );
        const first = controls[0],
          last = controls[controls.length - 1];
        const active = document.activeElement as HTMLElement;
        if (!first) {
          e.preventDefault();
          return;
        }
        if (
          !controls.includes(active) ||
          (e.shiftKey && active === first) ||
          (!e.shiftKey && active === last)
        ) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      }}
      onCancel={(e) => {
        e.preventDefault();
        setModal(null);
      }}
      onClick={(e) => {
        if (e.target !== e.currentTarget) return;
        const r = e.currentTarget.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          setModal(null);
      }}
    >
      <button
        className="close-modal icon-button"
        aria-label="Cerrar ventana"
        onClick={() => setModal(null)}
      >
        ✕
      </button>
      <div
        id="modal-content"
        key={`${modal?.kind}-${modal?.id}-${modal?.role}`}
      >
        {ready ? content : <p>Cargando datos de demostración…</p>}
      </div>
    </dialog>
  );
}
