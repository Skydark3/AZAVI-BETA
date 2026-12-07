"use client";
/* Sección «Personaliza»: cotizador rápido de la caja de envío personalizada.
   Usa las mismas reglas de precio que el cotizador del producto (modules/catalog/logic)
   y agrega a la misma solicitud de cotización. */
import { useEffect, useRef, useState } from "react";
import { products, suppliers } from "../modules/catalog/data";
import {
  finishes,
  money,
  quoteUnit,
  type Finish,
} from "../modules/catalog/logic";
import { enlaceWhatsApp } from "../modules/contact";
import { Action, useStore } from "./StoreProvider";
import { Icon, Pico } from "./Icon";

const ID_PRODUCTO = 6;
const CANTIDADES = [100, 500, 1000] as const;
type Cantidad = (typeof CANTIDADES)[number] | "mas";
const ORDEN_ACABADOS: Finish[] = ["Personalizado", "Kraft", "Blanco"];

/* Cuenta suave hasta el nuevo total (quieto con «Reducir movimiento»). */
function useNumeroAnimado(valor: number) {
  const [mostrado, setMostrado] = useState(valor);
  const actual = useRef(valor);
  useEffect(() => {
    const desde = actual.current;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duracion = quieto || desde === valor ? 0 : 650;
    let cuadro = 0;
    const inicio = performance.now();
    const paso = (t: number) => {
      const k = duracion ? Math.min(1, (t - inicio) / duracion) : 1;
      const v = desde + (valor - desde) * (1 - Math.pow(1 - k, 3));
      actual.current = v;
      setMostrado(v);
      if (k < 1) cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [valor]);
  return mostrado;
}

export function QuickQuote() {
  const { setState, toast } = useStore();
  const p = products.find((x) => x.id === ID_PRODUCTO)!;
  const proveedor = suppliers.find((s) => s.id === p.supplier);
  const acabados = ORDEN_ACABADOS.filter((f) => finishes(p).includes(f));
  const [acabado, setAcabado] = useState<Finish>(acabados[0]);
  const [cantidad, setCantidad] = useState<Cantidad>(100);
  const [referencia, setReferencia] = useState("");
  const n = cantidad === "mas" ? null : cantidad;
  const unidad = n ? quoteUnit(p, n, acabado) : p.price;
  const total = useNumeroAnimado(n ? unidad * n : 0);
  const mensaje = `Hola AZAVI, quiero cotizar: ${p.name} · Acabado: ${acabado} · Cantidad: ${
    n ? `${n} und.` : "más de 1000 und."
  }${referencia ? " · Tengo una foto de referencia" : ""} (vengo del cotizador de la web)`;

  function agregar() {
    if (!n) return;
    setState((s) => ({
      ...s,
      cart: [
        ...s.cart,
        {
          key: crypto.randomUUID(),
          id: p.id,
          qty: n,
          finish: acabado,
          unit: unidad,
          refName: referencia,
        },
      ],
    }));
    toast("Empaque añadido a tu solicitud.");
  }

  return (
    <section className="personaliza" id="personaliza" aria-labelledby="t-personaliza">
      <div className="contenedor personaliza__marco">
        <div className="personaliza__texto">
          <p className="etiqueta etiqueta--clara">
            <Pico />
            Tu marca, en cada entrega
          </p>
          <h2 id="t-personaliza" data-dividir>
            Que tu empaque sea tan único como tu negocio.
          </h2>
          <p>Elige un empaque, personalízalo y calcula tu cotización al instante.</p>
          <ol className="mini-pasos">
            <li>
              <span>1</span>Elige el acabado
            </li>
            <li>
              <span>2</span>Elige la cantidad
            </li>
            <li>
              <span>3</span>Sube una foto de referencia
            </li>
          </ol>
          <Action className="enlace-claro" action="custom">
            Ver todos los personalizables <Icon name="arrow" />
          </Action>
        </div>

        <div className="quick-quote" data-acabado={acabado} data-cotizador>
          <div className="quick-quote__cabeza">
            <p className="etiqueta">
              <span className="punto-vivo" aria-hidden="true" />
              ¡Cotiza en segundos!
            </p>
            <span className="quick-quote__demo">Precios demo</span>
          </div>
          <div className="quick-quote__producto">
            <div className="quick-quote__foto">
              <img
                src="/assets/productos/envio.webp"
                width={438}
                height={312}
                alt={`${p.name} con acabado ${acabado.toLowerCase()}`}
                loading="lazy"
                key={acabado}
              />
            </div>
            <div>
              <h3>{p.name}</h3>
              <p>
                {proveedor?.name} · {p.size}
              </p>
            </div>
          </div>
          <fieldset className="qq-grupo">
            <legend>Acabado del empaque</legend>
            <div className="opciones">
              {acabados.map((f) => (
                <label className="opcion" key={f}>
                  <input
                    type="radio"
                    name="qq-acabado"
                    value={f}
                    checked={acabado === f}
                    onChange={() => setAcabado(f)}
                  />
                  <span>
                    <i className={`muestra muestra--${f.toLowerCase()}`} aria-hidden="true" />
                    {f}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="qq-grupo">
            <legend>Cantidad</legend>
            <div className="opciones">
              {[...CANTIDADES, "mas" as const].map((c) => (
                <label className="opcion" key={c}>
                  <input
                    type="radio"
                    name="qq-cantidad"
                    value={c}
                    checked={cantidad === c}
                    onChange={() => setCantidad(c)}
                  />
                  <span>{c === "mas" ? "+1,000" : `${c.toLocaleString("en-US")} und.`}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="qq-subir">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) {
                  setReferencia("");
                  return;
                }
                if (
                  !["image/png", "image/jpeg", "image/webp"].includes(f.type) ||
                  f.size > 5 * 1024 * 1024
                ) {
                  e.target.value = "";
                  setReferencia("");
                  toast("Elige una imagen PNG, JPG o WebP de hasta 5 MB.");
                  return;
                }
                setReferencia(f.name);
              }}
            />
            <Icon name="upload" />
            <span>
              <strong>{referencia || "Sube una foto de referencia"}</strong>
              <small>PNG, JPG o WebP · opcional · no se envía ni se guarda</small>
            </span>
          </label>
          <div className="qq-total" aria-live="polite">
            <div>
              <p>Total estimado</p>
              <small>
                {n
                  ? `${n.toLocaleString("en-US")} und. × ${money(unidad)} · precio demo`
                  : "Más de 1,000 und. · el proveedor te cotiza"}
              </small>
            </div>
            <strong>{n ? money(total) : "A medida"}</strong>
          </div>
          {n ? (
            <button type="button" className="cta cta--ancho" onClick={agregar}>
              <Icon name="plus" />
              <span>Agregar a mi cotización</span>
            </button>
          ) : null}
          <a
            className={n ? "qq-whatsapp" : "cta cta--ancho"}
            href={enlaceWhatsApp(mensaje)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="whatsapp" />
            <span>Cotizar por WhatsApp</span>
          </a>
          <p className="qq-nota">
            Estimado sin envío; el precio final lo confirma el proveedor.
            Descuento demo: 8% desde 500 und. y 15% desde 1,000 und.
          </p>
        </div>
      </div>
    </section>
  );
}
