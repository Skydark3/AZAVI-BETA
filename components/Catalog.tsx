"use client";
import type { CSSProperties } from "react";
import {
  categories,
  products,
  suppliers,
  type Product,
} from "../modules/catalog/data";
import { money, selectProducts } from "../modules/catalog/logic";
import { Action, useStore } from "./StoreProvider";
import { Icon, Pico } from "./Icon";
import { Logo } from "./Logo";

/* Fotos recortadas de cada empaque (mismo índice que `image` en los datos). */
const fotos: { src: string; w: number; h: number }[] = [
  { src: "/assets/productos/pizza.webp", w: 468, h: 288 },
  { src: "/assets/productos/torta.webp", w: 444, h: 350 },
  { src: "/assets/productos/bolsa.webp", w: 300, h: 440 },
  { src: "/assets/productos/hamburguesa.webp", w: 425, h: 400 },
  { src: "/assets/productos/postres.webp", w: 458, h: 309 },
  { src: "/assets/productos/envio.webp", w: 438, h: 312 },
];
export const fotoDe = (index: number) => fotos[index] ?? fotos[5];

/** Foto decorativa sin texto alternativo, para usar dentro de botones o escenas. */
export function FotoProducto({
  index,
  className,
  eager,
}: {
  index: number;
  className?: string;
  eager?: boolean;
}) {
  const f = fotoDe(index);
  return (
    <img
      className={className}
      src={f.src}
      width={f.w}
      height={f.h}
      alt=""
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

export function Photo({
  index,
  extra = "",
}: {
  index: number;
  extra?: string;
}) {
  return (
    <div
      className={`product-image ${extra}`}
      role="img"
      aria-label="Imagen ilustrativa de empaque"
    >
      <FotoProducto index={index} />
    </div>
  );
}

/* ============ Menú ============ */
export function Header() {
  const { filters, setFilters, state } = useStore();
  return (
    <>
      <header className="nav" data-nav>
        <div className="nav__barra">
          <a className="nav__logo" href="#" aria-label="AZAVI inicio">
            <Logo />
          </a>
          <form
            className="search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              setFilters((f) => ({
                ...f,
                category: "all",
                filter: "all",
                supplier: null,
              }));
              document.getElementById("catalogo")?.scrollIntoView();
            }}
          >
            <Icon name="search" />
            <input
              aria-label="Buscar empaques o proveedores"
              placeholder="Buscar empaques o proveedores"
              autoComplete="off"
              value={filters.search}
              onChange={(e) =>
                setFilters((f) => ({ ...f, search: e.target.value }))
              }
            />
            <button aria-label="Buscar" type="submit">
              <Icon name="arrow" />
            </button>
          </form>
          <div className="nav__acciones">
            <Action className="nav__vender" action="register" role="supplier">
              Vende en Azavi <Icon name="diagonal" />
            </Action>
            <Action
              className="icono-btn"
              action="account"
              aria-label="Mi cuenta"
            >
              <Icon name="user" />
            </Action>
            <Action
              className="icono-btn cart-button"
              action="cart"
              aria-label="Abrir carrito de cotizaciones"
            >
              <Icon name="bag" />
              <span className="cart-count" data-vacio={state.cart.length === 0}>
                {state.cart.length}
              </span>
            </Action>
          </div>
        </div>
      </header>
      <nav className="subnav" aria-label="Secciones">
        <div className="subnav__fila">
          <Action className="subnav__cuenta" action="orders">
            <Icon name="clock" /> Mis solicitudes
          </Action>
          <a className="subnav__cuenta identity-link" href="/cuenta">
            <Icon name="user" /> Cuenta real
          </a>
          <span className="subnav__separador" aria-hidden="true" />
          <a href="#catalogo">Explorar empaques</a>
          <a href="#proveedores">Proveedores</a>
          <a href="#como-funciona">Cómo funciona</a>
          <span className="subnav__lugar">
            <Icon name="pin" /> Lima, Perú
          </span>
          <span className="demo-tag">Versión demo</span>
        </div>
      </nav>
    </>
  );
}

/* ============ Categorías ============ */
export function Categories() {
  const { filters, setFilters, reset } = useStore();
  return (
    <section className="categorias" aria-labelledby="category-title">
      <div className="contenedor">
        <div className="cabecera-sec cabecera-sec--fila">
          <div>
            <p className="etiqueta">
              <Pico />
              Explora por categoría
            </p>
            <h2 id="category-title" data-dividir>
              ¿Qué necesitas empacar?
            </h2>
          </div>
          <a className="enlace-sec" href="#catalogo" onClick={reset}>
            Ver todo el catálogo <Icon name="diagonal" />
          </a>
        </div>
        <div className="category-grid">
          {categories.map((c) => {
            const n = products.filter((p) => p.category === c.id).length;
            const activa = filters.category === c.id;
            return (
              <button
                key={c.id}
                className={`cat category-button ${activa ? "selected" : ""}`}
                aria-pressed={activa}
                onClick={() => {
                  setFilters((f) => ({
                    ...f,
                    category: f.category === c.id ? "all" : c.id,
                    filter: "all",
                    search: "",
                    supplier: null,
                  }));
                  document.getElementById("catalogo")?.scrollIntoView();
                }}
              >
                <span className="cat__luz" aria-hidden="true" />
                <FotoProducto index={c.img} className="cat__foto" />
                <span className="cat__nombre">{c.name}</span>
                <span className="cat__cuenta">
                  {n} {n === 1 ? "empaque" : "empaques"}
                </span>
                <Icon name="diagonal" className="cat__flecha" />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ============ Tarjeta de producto ============ */
export function ProductCard({ p }: { p: Product }) {
  const { state, setState, compare, setCompare, setModal, toast } = useStore();
  const favorite = state.favorites.includes(p.id);
  const proveedor = suppliers.find((s) => s.id === p.supplier);
  const open = () => setModal({ kind: "product", id: p.id });
  const destacada = p.id === 6;
  return (
    <article
      className={`product-card${destacada ? " product-card--destacada" : ""}`}
    >
      <div className="product-card-top">
        {destacada && (
          <svg
            className="product-orbit"
            viewBox="0 0 400 200"
            aria-hidden="true"
            focusable="false"
          >
            <ellipse cx="200" cy="100" rx="186" ry="66" transform="rotate(-10 200 100)" />
          </svg>
        )}
        <button
          className="product-view"
          aria-label={`Ver ${p.name}`}
          onClick={open}
        >
          <Photo index={p.image} />
        </button>
        <span className="product-badge">{p.badge}</span>
        <button
          className={`favorite ${favorite ? "active" : ""}`}
          aria-label={`${favorite ? "Quitar de" : "Guardar en"} favoritos: ${p.name}`}
          aria-pressed={favorite}
          onClick={() =>
            setState((s) => ({
              ...s,
              favorites: favorite
                ? s.favorites.filter((id) => id !== p.id)
                : [...s.favorites, p.id],
            }))
          }
        >
          <Icon name="heart" />
        </button>
      </div>
      <div className="product-info">
        <button
          className="provider-link"
          onClick={() => setModal({ kind: "supplier", id: p.supplier })}
        >
          {proveedor?.name} · {proveedor?.location}
        </button>
        <button className="product-name" onClick={open}>
          {p.name}
        </button>
        <p className="spec-line">
          {p.size} · {p.kraft ? "Kraft natural" : "Acabado blanco / color"}
        </p>
        <div className="product-meta">
          <span>
            <Icon name="box" /> Mín. {p.min} unidades
          </span>
          <span>
            <Icon name="clock" /> {p.days}
          </span>
        </div>
        <div className="price">
          {money(p.price)} <small>/ unidad</small>
        </div>
        <div className="product-bottom">
          <button className="quote-button" onClick={open}>
            Cotizar empaque <Icon name="arrow" />
          </button>
          <label className="compare-check">
            <input
              type="checkbox"
              checked={compare.includes(p.id)}
              onChange={(e) => {
                if (e.target.checked && compare.length >= 3) {
                  toast("Puedes comparar hasta 3 empaques a la vez.");
                  return;
                }
                setCompare((ids) =>
                  e.target.checked
                    ? [...ids, p.id]
                    : ids.filter((id) => id !== p.id),
                );
              }}
            />{" "}
            Comparar
          </label>
        </div>
      </div>
    </article>
  );
}

/* ============ Catálogo ============ */
const precios = products.map((p) => p.price);
const PRECIO_MIN = Math.min(...precios);
const PRECIO_MAX = Math.max(...precios);
const TRAMOS = 8;
const anchoTramo = (PRECIO_MAX - PRECIO_MIN) / TRAMOS;
/* Cuántos empaques hay en cada tramo de precio (sale de los datos del catálogo). */
const histograma = (() => {
  const cuentas = Array.from({ length: TRAMOS }, () => 0);
  precios.forEach((v) => {
    cuentas[Math.min(TRAMOS - 1, Math.floor((v - PRECIO_MIN) / anchoTramo))]++;
  });
  const mayor = Math.max(...cuentas);
  return cuentas.map((c) => (c ? 0.25 + (0.75 * c) / mayor : 0.08));
})();

export function Catalog() {
  const {
    state,
    filters,
    setFilters,
    compare,
    setCompare,
    setModal,
    toast,
    reset,
  } = useStore();
  const list = selectProducts(filters, state.favorites);
  const tope = filters.maxPrice ?? PRECIO_MAX;
  return (
    <section className="catalog" id="catalogo">
      <div className="contenedor">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              <Pico />
              Encuentra tu próximo empaque
            </span>
            <h2>
              {filters.supplier
                ? `Empaques de ${suppliers.find((s) => s.id === filters.supplier)?.name}`
                : filters.category === "all"
                  ? "Pequeños detalles. Grandes marcas."
                  : `Empaques ${categories.find((c) => c.id === filters.category)?.name.toLowerCase()}`}
            </h2>
          </div>
          <label className="sort-label">
            Ordenar por{" "}
            <select
              aria-label="Ordenar productos"
              value={filters.sort}
              onChange={(e) =>
                setFilters((f) => ({ ...f, sort: e.target.value }))
              }
            >
              <option value="recommended">Recomendados</option>
              <option value="price-asc">Menor precio</option>
              <option value="price-desc">Mayor precio</option>
              <option value="minimum">Menor pedido mínimo</option>
            </select>
          </label>
        </div>
        <div className="catalog-toolbar">
          <div className="chips">
            {[
              ["all", "Todos"],
              ["kraft", "Kraft"],
              ["custom", "Personalizables"],
              ["small", "Desde 50 unidades"],
              ["favorites", "♡ Favoritos"],
            ].map(([id, label]) => (
              <button
                key={id}
                className={`chip ${filters.filter === id ? "selected" : ""}`}
                aria-pressed={filters.filter === id}
                onClick={() => setFilters((f) => ({ ...f, filter: id }))}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="catalog-count" aria-live="polite">
            {list.length} productos
          </span>
        </div>
        <p className="demo-note">
          Catálogo de demostración · Productos, proveedores, precios e imágenes
          referenciales.
        </p>
        <div className="catalogo__cuerpo">
          <aside className="filtros" aria-label="Más filtros">
            <div className="filtro filtro--precio">
              <p className="filtro__titulo">Precio por unidad</p>
              <div className="histo" aria-hidden="true">
                {histograma.map((h, i) => (
                  <span
                    key={i}
                    className={PRECIO_MIN + i * anchoTramo > tope + 1e-9 ? "fuera" : ""}
                    style={{ "--h": h } as CSSProperties}
                  />
                ))}
              </div>
              <input
                className="rango"
                type="range"
                min={PRECIO_MIN}
                max={PRECIO_MAX}
                step={0.05}
                value={tope}
                aria-label="Precio máximo por unidad"
                onChange={(e) => {
                  const v = e.target.valueAsNumber;
                  setFilters((f) => ({
                    ...f,
                    maxPrice: v >= PRECIO_MAX - 1e-6 ? null : v,
                  }));
                }}
              />
              <p className="filtro__valor">
                Hasta <strong>{money(tope)}</strong>
              </p>
            </div>
            <label className="filtro filtro--proveedor">
              <span className="filtro__titulo">Proveedor</span>
              <select
                value={filters.supplier ?? ""}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    supplier: e.target.value ? Number(e.target.value) : null,
                  }))
                }
              >
                <option value="">Todos los proveedores</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="text-button filtros__reset"
              onClick={reset}
            >
              Restablecer filtros
            </button>
          </aside>
          <div className="productos">
            <div className="products">
              {list.length ? (
                list.map((p) => <ProductCard key={p.id} p={p} />)
              ) : (
                <div className="empty">
                  <h3>No encontramos empaques con esos filtros.</h3>
                  <p>Prueba otra búsqueda o explora todo el catálogo.</p>
                  <button className="button primary" onClick={reset}>
                    Limpiar filtros
                  </button>
                </div>
              )}
            </div>
            {compare.length > 0 && (
              <div className="compare-bar">
                <span>{compare.length} de 3 seleccionados</span>
                <button
                  className="button primary"
                  onClick={() =>
                    compare.length < 2
                      ? toast("Selecciona al menos 2 empaques para comparar.")
                      : setModal({ kind: "compare" })
                  }
                >
                  Comparar selección <Icon name="arrow" />
                </button>
                <button className="text-button" onClick={() => setCompare([])}>
                  Limpiar
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============ Proveedores ============ */
export function Suppliers() {
  const { setModal } = useStore();
  return (
    <section
      className="supplier-section"
      id="proveedores"
      aria-labelledby="t-proveedores"
    >
      <div className="contenedor">
        <div className="cabecera-sec cabecera-sec--fila">
          <div>
            <p className="etiqueta etiqueta--clara">
              <Pico />
              Conectamos talento con oportunidades
            </p>
            <h2 id="t-proveedores" data-dividir>
              Encuentra a tu próximo aliado.
            </h2>
          </div>
          <Action className="enlace-claro" action="register" role="supplier">
            Quiero ser proveedor <Icon name="diagonal" />
          </Action>
        </div>
        <p className="demo-note">
          Perfiles ilustrativos para explorar la experiencia de compra.
        </p>
        <div className="supplier-grid">
          {suppliers.map((s) => (
            <article className="supplier-card" key={s.id}>
              <div className="supplier-avatar" aria-hidden="true">
                {s.initial}
              </div>
              <div className="supplier-body">
                <h3>{s.name}</h3>
                <p>{s.specialty}</p>
                <p className="supplier-meta">
                  <Icon name="pin" /> {s.location} · Mín. {s.min} und.
                </p>
                <button onClick={() => setModal({ kind: "supplier", id: s.id })}>
                  Conocer proveedor <Icon name="arrow" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
