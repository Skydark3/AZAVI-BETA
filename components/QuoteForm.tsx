"use client";
import { DialogTitle } from "./DialogTitle";
import { useEffect, useState, type FormEvent } from "react";
import type { Product } from "../modules/catalog/data";
import { suppliers } from "../modules/catalog/data";
import {
  finishes,
  money,
  quoteUnit,
  validQuantity,
  type Finish,
} from "../modules/catalog/logic";
import { Photo } from "./Catalog";
import { useStore } from "./StoreProvider";
export function QuoteForm({ p }: { p: Product }) {
  const { setModal, setState, toast } = useStore();
  const [qty, setQty] = useState(Math.max(100, p.min)),
    [finish, setFinish] = useState<Finish>(
      p.kraft ? "Kraft" : p.id === 6 ? "Personalizado" : "Blanco",
    ),
    [reference, setReference] = useState<File | null>(null),
    [preview, setPreview] = useState("");
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  const valid = validQuantity(p, qty),
    unit = quoteUnit(p, qty, finish);
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setState((s) => ({
      ...s,
      cart: [
        ...s.cart,
        {
          key: crypto.randomUUID(),
          id: p.id,
          qty,
          finish,
          unit,
          refName: reference?.name || "",
        },
      ],
    }));
    setModal(null);
    toast("Empaque añadido a tu solicitud.");
  }
  return (
    <div className="modal-grid">
      <div>
        <div className="modal-image">
          <Photo index={p.image} />
        </div>
        <p className="small-text">Imagen referencial generada para la demo.</p>
        <dl className="details">
          {[
            ["Material", p.material],
            ["Medidas", p.size],
            ["Gramaje referencial", p.weight],
            ["Fabricación estimada", p.days],
          ].map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <button
          className="provider-link"
          onClick={() => setModal({ kind: "supplier", id: p.supplier })}
        >
          Ver proveedor: {suppliers.find((s) => s.id === p.supplier)?.name} ↗
        </button>
      </div>
      <div>
        <span className="eyebrow">COTIZA EN SEGUNDOS</span>
        <DialogTitle>{p.name}</DialogTitle>
        <p>Configura tu empaque y calcula un estimado.</p>
        <form onSubmit={submit}>
          <label className="field">
            Acabado
            <select
              value={finish}
              onChange={(e) => setFinish(e.target.value as Finish)}
            >
              {finishes(p).map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Cantidad · mínimo {p.min} unidades
            <input
              type="number"
              min={p.min}
              max={100000}
              step={1}
              value={Number.isNaN(qty) ? "" : qty}
              onChange={(e) => setQty(e.target.valueAsNumber)}
              required
            />
          </label>
          <div className="chips">
            {[100, 500, 1000].map((n) => (
              <button
                key={n}
                className="chip"
                type="button"
                onClick={() => setQty(n)}
              >
                {n.toLocaleString("en-US")} und.
              </button>
            ))}
          </div>
          <label className="field">
            Imagen de referencia (opcional)
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setReference(null);
                setPreview("");
                if (!f) return;
                if (
                  !["image/png", "image/jpeg", "image/webp"].includes(f.type) ||
                  f.size > 5 * 1024 * 1024
                ) {
                  e.target.value = "";
                  toast("Elige una imagen PNG, JPG o WebP de hasta 5 MB.");
                  return;
                }
                setReference(f);
                setPreview(URL.createObjectURL(f));
              }}
            />
            <span className="small-text">
              PNG, JPG o WebP · máx. 5 MB. Solo vista previa; no se envía ni se
              conserva.
            </span>
          </label>
          {preview && (
            <img
              className="reference-preview"
              src={preview}
              alt="Vista previa de tu referencia"
            />
          )}
          <div className="quote-total" aria-live="polite">
            <div>
              <span className="small-text">Total estimado</span>
              <div className="small-text">
                {valid
                  ? `${money(unit)} por unidad`
                  : `Ingresa de ${p.min} a 100,000 unidades`}
              </div>
            </div>
            <strong>{valid ? money(unit * qty) : "—"}</strong>
          </div>
          <p className="small-text">
            Precios de demostración. Estimado sin envío; impuestos y precio
            final por confirmar con el proveedor. Descuento demo: 8% desde 500
            und. y 15% desde 1,000 und.
          </p>
          <button className="button primary full" type="submit">
            Añadir a mi solicitud <span>+</span>
          </button>
        </form>
      </div>
    </div>
  );
}
