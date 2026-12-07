"use client";
import { categories, suppliers, type Product } from "../modules/catalog/data";
import { money, selectProducts } from "../modules/catalog/logic";
import { Action, useStore } from "./StoreProvider";
import { Icon } from "./Icon";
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
      style={{
        backgroundPosition: `${(index % 3) * 50}% ${Math.floor(index / 3) * 100}%`,
      }}
    />
  );
}
export function Header() {
  const { filters, setFilters, state } = useStore();
  return (
    <>
      <div className="announcement">
        Un gran negocio empieza con un buen empaque.{" "}
        <a href="#catalogo">
          Encuentra el tuyo <span>↗</span>
        </a>
        <span className="demo-tag">Versión demo</span>
      </div>
      <header>
        <div className="header-inner">
          <a className="logo" href="#" aria-label="AZAVI inicio">
            azavi<span>®</span>
          </a>
          <form
            className="search"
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
              placeholder="¿Qué empaque necesita tu negocio?"
              autoComplete="off"
              value={filters.search}
              onChange={(e) =>
                setFilters((f) => ({ ...f, search: e.target.value }))
              }
            />
            <button aria-label="Buscar" type="submit">
              Buscar
            </button>
          </form>
          <div className="header-actions">
            <Action
              className="text-button desktop"
              action="register"
              role="supplier"
            >
              Vende en Azavi <span>↗</span>
            </Action>
            <Action
              className="icon-button"
              action="account"
              aria-label="Mi cuenta"
            >
              <Icon name="user" />
            </Action>
            <Action
              className="icon-button cart-button"
              action="cart"
              aria-label="Abrir carrito de cotizaciones"
            >
              <Icon name="bag" />
              <span>{state.cart.length}</span>
            </Action>
          </div>
        </div>
      </header>
      <nav className="main-nav">
        <div className="container">
          <a className="active" href="#catalogo">
            Explorar empaques
          </a>
          <a href="#proveedores">Proveedores</a>
          <a href="#como-funciona">Cómo funciona</a>
          <Action action="orders">Mis solicitudes</Action>
          <span className="nav-location">
            <Icon name="pin" /> Lima, Perú
          </span>
          <a className="identity-link" href="/cuenta">
            Cuenta real
          </a>
        </div>
      </nav>
    </>
  );
}
export function Categories() {
  const { filters, setFilters, reset } = useStore();
  return (
    <section className="categories container" aria-labelledby="category-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">PARA CADA IDEA, UN EMPAQUE</span>
          <h2 id="category-title">¿Qué tienes en mente?</h2>
        </div>
        <a href="#catalogo" onClick={reset}>
          Ver todo el catálogo <span>↗</span>
        </a>
      </div>
      <div className="category-grid">
        {categories.map((c) => (
          <button
            key={c.id}
            className={`category-button ${filters.category === c.id ? "selected" : ""}`}
            aria-pressed={filters.category === c.id}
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
            <div className="category-image">
              <Photo index={c.img} />
            </div>
            <span>{c.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
export function ProductCard({ p }: { p: Product }) {
  const { state, setState, compare, setCompare, setModal, toast } = useStore();
  const favorite = state.favorites.includes(p.id);
  const open = () => setModal({ kind: "product", id: p.id });
  return (
    <article className="product-card">
      <div className="product-card-top">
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
          {favorite ? "♥" : "♡"}
        </button>
      </div>
      <div className="product-info">
        <button
          className="provider-link"
          onClick={() => setModal({ kind: "supplier", id: p.supplier })}
        >
          {suppliers.find((s) => s.id === p.supplier)?.name} · Lima ↗
        </button>
        <button className="product-name" onClick={open}>
          {p.name}
        </button>
        <p className="spec-line">
          {p.size} · {p.kraft ? "Kraft natural" : "Acabado blanco / color"}
        </p>
        <div className="price">
          {money(p.price)} <small>/ unidad</small>
        </div>
        <div className="product-meta">
          <span>Mín. {p.min} unidades</span>
          <span>◷ {p.days}</span>
        </div>
        <div className="product-bottom">
          <button className="quote-button" onClick={open}>
            Cotizar empaque ↗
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
  return (
    <section className="catalog container" id="catalogo">
      <div className="section-heading">
        <div>
          <span className="eyebrow">ENCUENTRA TU PRÓXIMO EMPAQUE</span>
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
        <span aria-live="polite">{list.length} productos</span>
      </div>
      <p className="demo-note">
        Catálogo de demostración · Productos, proveedores, precios e imágenes
        referenciales.
      </p>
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
            Comparar selección →
          </button>
          <button className="text-button" onClick={() => setCompare([])}>
            Limpiar
          </button>
        </div>
      )}
    </section>
  );
}
export function Suppliers() {
  const { setModal } = useStore();
  return (
    <section className="supplier-section container" id="proveedores">
      <div className="section-heading">
        <div>
          <span className="eyebrow">CONECTAMOS TALENTO CON OPORTUNIDADES</span>
          <h2>Encuentra a tu próximo aliado.</h2>
        </div>
        <Action className="text-button" action="register" role="supplier">
          Quiero ser proveedor ↗
        </Action>
      </div>
      <p className="demo-note">
        Perfiles ilustrativos para explorar la experiencia de compra.
      </p>
      <div className="supplier-grid">
        {suppliers.map((s) => (
          <article className="supplier-card" key={s.id}>
            <div className="supplier-avatar">{s.initial}</div>
            <div>
              <h3>{s.name}</h3>
              <p>
                {s.specialty}
                <br />
                {s.location} · Mín. {s.min} und.
              </p>
              <button onClick={() => setModal({ kind: "supplier", id: s.id })}>
                Conocer proveedor →
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
