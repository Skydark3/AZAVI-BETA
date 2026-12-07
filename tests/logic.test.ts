import test from "node:test";
import assert from "node:assert/strict";
import { products } from "../modules/catalog/data";
import {
  quoteUnit,
  selectProducts,
  validQuantity,
} from "../modules/catalog/logic";
import {
  emptyState,
  loadState,
  persistState,
} from "../modules/requests/storage";
const pizza = products[0];
test("buscar pizza encuentra los dos productos y admite acentos", () => {
  const filters = {
    category: "all",
    filter: "all",
    search: "pizza",
    supplier: null,
    sort: "recommended",
  };
  assert.deepEqual(
    selectProducts(filters, []).map((p) => p.id),
    [1, 8],
  );
  assert.equal(selectProducts({ ...filters, search: "carton" }, []).length, 3);
  assert.equal(
    selectProducts({ ...filters, search: "sin coincidencias" }, []).length,
    0,
  );
});
test("precio máximo por unidad, solo o combinado con otros filtros", () => {
  const base = {
    category: "all",
    filter: "all",
    search: "",
    supplier: null,
    sort: "price-asc",
  };
  assert.deepEqual(
    selectProducts({ ...base, maxPrice: 1.8 }, []).map((p) => p.id),
    [4, 3, 1],
  );
  assert.equal(selectProducts({ ...base, maxPrice: null }, []).length, 8);
  assert.equal(selectProducts({ ...base, maxPrice: 0.5 }, []).length, 0);
  assert.deepEqual(
    selectProducts({ ...base, maxPrice: 2.4, supplier: 1 }, []).map((p) => p.id),
    [4, 1, 7],
  );
});
test("filtros combinados, favoritos y orden por precio", () => {
  const f = {
    category: "pizza",
    filter: "favorites",
    search: "",
    supplier: null,
    sort: "price-desc",
  };
  assert.deepEqual(
    selectProducts(f, [1, 8]).map((p) => p.id),
    [8, 1],
  );
  assert.deepEqual(
    selectProducts({ ...f, supplier: 1 }, [1, 8]).map((p) => p.id),
    [1],
  );
  assert.equal(selectProducts({ ...f, filter: "small" }, []).length, 1);
});
test("descuentos en sus límites, recargos y redondeo monetario", () => {
  assert.equal(quoteUnit(pizza, 499, "Kraft"), 1.8);
  assert.equal(quoteUnit(pizza, 500, "Kraft"), 1.66);
  assert.equal(quoteUnit(pizza, 999, "Kraft"), 1.66);
  assert.equal(quoteUnit(pizza, 1000, "Kraft"), 1.53);
  assert.equal(quoteUnit(pizza, 100, "Personalizado"), 2.25);
  assert.equal(quoteUnit(pizza, 100, "Blanco"), 1.95);
  assert.equal(quoteUnit(products[5], 100, "Personalizado"), 3.2);
  assert.equal(quoteUnit(pizza, 500, "Kraft") * 500, 830);
});
test("cantidad entera, mínimo y máximo", () => {
  for (const n of [NaN, Infinity, 0, 49, 50.5, 100001])
    assert.equal(validQuantity(pizza, n), false);
  for (const n of [50, 100, 100000])
    assert.equal(validQuantity(pizza, n), true);
});
function memory() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };
}
test("recupera las claves originales y persiste sin perder carrito, perfil o solicitudes", () => {
  const storage = memory();
  const state = emptyState();
  state.cart = [
    {
      key: "legacy-key",
      id: 1,
      qty: 500,
      finish: "Kraft",
      unit: 1.66,
      refName: "referencia.png",
    },
  ];
  state.favorites = [1, 8];
  state.profile = { name: "Demo", email: "demo@example.test", role: "buyer" };
  state.orders = [
    {
      id: "AZ-DEMO",
      date: "2026-12-01T12:00:00Z",
      items: state.cart,
      customer: { name: "Demo", district: "Lima" },
      status: "Solicitada",
      total: 830,
    },
  ];
  assert.equal(persistState(storage, state), true);
  assert.deepEqual(loadState(storage), state);
});
test("JSON inválido, estructuras inesperadas y productos inexistentes no rompen la lectura", () => {
  const storage = memory();
  storage.setItem("azavi_cart", "{bad");
  storage.setItem("azavi_orders", '{"items":[]}');
  storage.setItem("azavi_profile", "[]");
  storage.setItem("azavi_favorites", '[1,1,999,"8",null]');
  assert.deepEqual(loadState(storage), { ...emptyState(), favorites: [1] });
  storage.setItem(
    "azavi_cart",
    JSON.stringify([
      { key: "x", id: 999, qty: 100, finish: "Kraft" },
      null,
      { key: "valid", id: 1, qty: 100, finish: "Kraft", unit: -500 },
    ]),
  );
  assert.equal(loadState(storage).cart[0].unit, 1.8);
  assert.equal(loadState(storage).cart.length, 1);
});
test("almacenamiento bloqueado y cuota excedida tienen resultado seguro", () => {
  assert.deepEqual(
    loadState({
      getItem() {
        throw Error("blocked");
      },
    }),
    emptyState(),
  );
  assert.equal(
    persistState(
      {
        setItem() {
          throw Error("quota");
        },
      },
      emptyState(),
    ),
    false,
  );
});
