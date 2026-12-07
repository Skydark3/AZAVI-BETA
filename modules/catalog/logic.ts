import { products, suppliers, type Product } from "./data";
export type Finish = "Kraft" | "Blanco" | "Personalizado";
export const money = (n: number) => "S/ " + n.toFixed(2);
export const finishes = (p: Product): Finish[] => [
  ...(p.kraft || p.id === 6 ? ["Kraft" as const] : []),
  "Blanco",
  ...(p.custom ? ["Personalizado" as const] : []),
];
export const validQuantity = (p: Product, qty: number) =>
  Number.isInteger(qty) && qty >= p.min && qty <= 100000;
export function quoteUnit(p: Product, qty: number, finish: Finish) {
  const discount = qty >= 1000 ? 0.85 : qty >= 500 ? 0.92 : 1;
  return (
    Math.round(
      (p.price +
        (finish === "Personalizado" && p.id !== 6
          ? 0.45
          : finish === "Blanco" && p.kraft
            ? 0.15
            : 0)) *
        discount *
        100,
    ) / 100
  );
}
export interface Filters {
  category: string;
  filter: string;
  search: string;
  supplier: number | null;
  sort: string;
  /** Precio máximo por unidad. Sin valor no filtra por precio. */
  maxPrice?: number | null;
}
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function selectProducts(f: Filters, favorites: number[]) {
  const list = products.filter(
    (p) =>
      (f.category === "all" || p.category === f.category) &&
      (f.supplier === null || p.supplier === f.supplier) &&
      (f.maxPrice == null || p.price <= f.maxPrice + 1e-9) &&
      (f.filter === "all" ||
        (f.filter === "kraft" && p.kraft) ||
        (f.filter === "custom" && p.custom) ||
        (f.filter === "small" && p.min === 50) ||
        (f.filter === "favorites" && favorites.includes(p.id))) &&
      normalize(
        `${p.name} ${p.material} ${suppliers.find((s) => s.id === p.supplier)?.name}`,
      ).includes(normalize(f.search.trim())),
  );
  if (f.sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (f.sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (f.sort === "minimum") list.sort((a, b) => a.min - b.min);
  return list;
}
