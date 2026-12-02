import test from "node:test";
import assert from "node:assert/strict";
import {
  demoKeys,
  emptyState,
  loadState,
  parseItems,
  parseOrders,
  parseProfile,
  persistState,
  recoverState,
  removeDemoState,
} from "../modules/requests/storage";
const item = {
  key: "valid",
  id: 1,
  qty: 100,
  finish: "Kraft" as const,
  unit: 1.8,
  refName: "",
};
const profile = {
  name: "Perfil válido",
  email: "demo@example.test",
  role: "buyer",
};
function memory() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
}

test("cantidad malformada y registros mixtos no afectan perfil, favoritos o entradas válidas", () => {
  const storage = memory();
  storage.setItem(
    "azavi_cart",
    JSON.stringify([
      {
        key: "x",
        id: 1,
        qty: { valueOf: null, toString: null },
        finish: "Kraft",
      },
      ...[-1, 0, 49, 50.5, 100001, null, "100", {}, 1e309].map((qty) => ({
        ...item,
        qty,
      })),
      item,
    ]),
  );
  storage.setItem("azavi_profile", JSON.stringify(profile));
  storage.setItem("azavi_favorites", "[1,8]");
  const state = loadState(storage);
  assert.deepEqual(state.cart, [item]);
  assert.deepEqual(state.profile, profile);
  assert.deepEqual(state.favorites, [1, 8]);
});

test("una excepción de un registro no impide validar el siguiente", () => {
  const broken = {
    get id() {
      throw new Error("bad record");
    },
  };
  assert.deepEqual(parseItems([broken, item]), [item]);
  const order = {
    id: "AZ-DEMO",
    date: "2026-12-01T12:00:00Z",
    items: [item],
    customer: { name: "Demo" },
    status: "Solicitada",
    total: 180,
  };
  assert.deepEqual(
    parseOrders([
      {
        get id() {
          throw new Error("bad order");
        },
      },
      order,
    ]),
    [order],
  );
});

test("roles y estados se validan por tipo sin coerción de objetos o arrays", () => {
  for (const role of [{ valueOf: null, toString: null }, ["buyer"], null])
    assert.equal(parseProfile({ ...profile, role }), null);
  for (const status of [
    { valueOf: null, toString: null },
    ["Solicitada"],
    null,
  ])
    assert.deepEqual(
      parseOrders([
        { id: "x", date: "2026-12-01", items: [item], customer: {}, status },
      ]),
      [],
    );
});

test("JSON corrupto, clave ausente y lectura fallida tienen resultados distintos y aislados", () => {
  const storage = memory();
  storage.setItem("azavi_cart", "{bad");
  storage.setItem("azavi_profile", JSON.stringify(profile));
  const result = recoverState({
    ...storage,
    getItem(key) {
      if (key === "azavi_orders") throw Error("blocked");
      return storage.getItem(key);
    },
  });
  assert.deepEqual(result.status, {
    cart: "invalid",
    orders: "unreadable",
    profile: "loaded",
    favorites: "missing",
  });
  assert.deepEqual(result.state.profile, profile);
  const attempted: string[] = [];
  const keys = demoKeys.filter((key) =>
    ["loaded", "missing"].includes(result.status[key]),
  );
  persistState(
    {
      setItem(key, value) {
        attempted.push(key);
        storage.setItem(key, value);
      },
    },
    result.state,
    keys,
  );
  assert.deepEqual(attempted, ["azavi_favorites", "azavi_profile"]);
  assert.equal(storage.getItem("azavi_cart"), "{bad");
});

test("un fallo de escritura no impide persistir las otras claves habilitadas", () => {
  const calls: string[] = [];
  assert.equal(
    persistState(
      {
        setItem(key) {
          calls.push(key);
          if (key === "azavi_cart") throw Error("quota");
        },
      },
      emptyState(),
    ),
    false,
  );
  assert.deepEqual(
    calls,
    demoKeys.map((key) => "azavi_" + key),
  );
});

test("removeItem elimina las cuatro claves aunque setItem falle y conserva claves ajenas", () => {
  const storage = memory();
  persistState(storage, {
    ...emptyState(),
    cart: [item],
    profile: profile as NonNullable<ReturnType<typeof emptyState>["profile"]>,
  });
  storage.setItem("another_app", "keep");
  const blockedStorage = {
    ...storage,
    setItem() {
      throw Error("blocked");
    },
  };
  const result = removeDemoState(blockedStorage);
  assert.deepEqual(result, { removed: [...demoKeys], failed: [] });
  assert.deepEqual(loadState(storage), emptyState());
  assert.equal(storage.getItem("another_app"), "keep");
  for (const key of demoKeys)
    assert.equal(storage.getItem("azavi_" + key), null);
});

test("eliminación parcial intenta cada clave y distingue las que permanecen", () => {
  const storage = memory();
  storage.setItem("azavi_profile", JSON.stringify(profile));
  storage.setItem("another_app", "keep");
  const attempted: string[] = [];
  const result = removeDemoState({
    removeItem(key) {
      attempted.push(key);
      if (key === "azavi_profile") throw Error("blocked");
      storage.removeItem(key);
    },
  });
  assert.deepEqual(
    attempted,
    demoKeys.map((key) => "azavi_" + key),
  );
  assert.deepEqual(result.failed, ["profile"]);
  assert.deepEqual(result.removed, ["cart", "favorites", "orders"]);
  assert.deepEqual(loadState(storage).profile, profile);
  assert.equal(storage.getItem("another_app"), "keep");
});
