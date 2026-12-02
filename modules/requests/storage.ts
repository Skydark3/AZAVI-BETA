import { products } from "../catalog/data";
import { finishes, validQuantity, quoteUnit } from "../catalog/logic";
import type { CartItem, DemoRequest, DemoState, Profile } from "./types";
export const emptyState = (): DemoState => ({
  cart: [],
  favorites: [],
  orders: [],
  profile: null,
});
export const demoKeys = ["cart", "favorites", "profile", "orders"] as const;
export type DemoKey = (typeof demoKeys)[number];
export type ReadStatus = "missing" | "loaded" | "invalid" | "unreadable";
export interface Recovery {
  state: DemoState;
  status: Record<DemoKey, ReadStatus>;
}
const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const text = (v: unknown, max = 500): v is string =>
  typeof v === "string" && v.length <= max;
function parseRecords<T>(value: unknown, parse: (row: unknown) => T[]): T[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 1000).flatMap((row) => {
    try {
      return parse(row);
    } catch {
      return [];
    }
  });
}
export function parseItems(v: unknown): CartItem[] {
  return parseRecords<CartItem>(v, (x) => {
    if (!record(x)) return [];
    const p = products.find((p) => p.id === x.id);
    if (
      !p ||
      !text(x.key, 100) ||
      typeof x.qty !== "number" ||
      !Number.isFinite(x.qty) ||
      !validQuantity(p, x.qty) ||
      !finishes(p).includes(x.finish as CartItem["finish"])
    )
      return [];
    const finish = x.finish as CartItem["finish"];
    return [
      {
        key: x.key,
        id: p.id,
        qty: x.qty,
        finish,
        unit: quoteUnit(p, x.qty, finish),
        refName: text(x.refName, 255) ? x.refName : "",
      },
    ];
  });
}
export function parseOrders(v: unknown): DemoRequest[] {
  return parseRecords<DemoRequest>(v, (x) => {
    if (
      !record(x) ||
      !text(x.id, 100) ||
      !text(x.date, 100) ||
      !Number.isFinite(Date.parse(x.date)) ||
      typeof x.status !== "string" ||
      ![
        "Solicitada",
        "Cotizada",
        "Aceptada",
        "En producción",
        "Entregada",
      ].includes(x.status) ||
      !record(x.customer)
    )
      return [];
    const items = parseItems(x.items);
    if (!items.length) return [];
    const customer = Object.fromEntries(
      Object.entries(x.customer).filter(([, v]) => text(v)),
    );
    return [
      {
        id: x.id,
        date: x.date,
        status: x.status as DemoRequest["status"],
        items,
        customer: customer as Record<string, string>,
        total: items.reduce((s, i) => s + i.qty * i.unit, 0),
      },
    ];
  });
}
export function parseProfile(v: unknown): Profile | null {
  if (
    !record(v) ||
    !text(v.name, 80) ||
    !text(v.email, 150) ||
    typeof v.role !== "string" ||
    !["buyer", "supplier"].includes(v.role)
  )
    return null;
  return Object.fromEntries(
    Object.entries(v).filter(([, v]) => text(v)),
  ) as Profile;
}
export function loadState(storage: Pick<Storage, "getItem">): DemoState {
  return recoverState(storage).state;
}

export function recoverState(storage: Pick<Storage, "getItem">): Recovery {
  const state = emptyState();
  const status = {} as Recovery["status"];
  // Each read and parser is isolated: a broken key must not reset another key.
  const read = <K extends DemoKey>(
    key: K,
    parse: (value: unknown) => DemoState[K],
  ) => {
    let raw: string | null;
    try {
      raw = storage.getItem("azavi_" + key);
    } catch {
      status[key] = "unreadable";
      return;
    }
    if (raw === null) {
      status[key] = "missing";
      return;
    }
    try {
      state[key] = parse(JSON.parse(raw) as unknown);
      status[key] = "loaded";
    } catch {
      status[key] = "invalid";
    }
  };
  read("cart", parseItems);
  read("orders", parseOrders);
  read("profile", parseProfile);
  read("favorites", (favorites) =>
    Array.isArray(favorites)
      ? [
          ...new Set(
            favorites.filter(
              (id): id is number =>
                typeof id === "number" && products.some((p) => p.id === id),
            ),
          ),
        ]
      : [],
  );
  return { state, status };
}
export function persistState(
  storage: Pick<Storage, "setItem">,
  state: DemoState,
  keys: readonly DemoKey[] = demoKeys,
) {
  let success = true;
  for (const key of keys) {
    try {
      storage.setItem("azavi_" + key, JSON.stringify(state[key]));
    } catch {
      success = false;
    }
  }
  return success;
}

export function removeDemoState(storage: Pick<Storage, "removeItem">) {
  const removed: DemoKey[] = [],
    failed: DemoKey[] = [];
  for (const key of demoKeys) {
    try {
      storage.removeItem("azavi_" + key);
      removed.push(key);
    } catch {
      failed.push(key);
    }
  }
  return { removed, failed };
}
