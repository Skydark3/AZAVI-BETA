import type { Finish } from "../catalog/logic";
export interface CartItem {
  key: string;
  id: number;
  qty: number;
  finish: Finish;
  unit: number;
  refName: string;
}
export type Status =
  "Solicitada" | "Cotizada" | "Aceptada" | "En producción" | "Entregada";
export interface DemoRequest {
  id: string;
  date: string;
  items: CartItem[];
  customer: Record<string, string>;
  status: Status;
  total: number;
}
export interface Profile {
  name: string;
  email: string;
  role: "buyer" | "supplier";
  [key: string]: string;
}
export interface DemoState {
  cart: CartItem[];
  favorites: number[];
  orders: DemoRequest[];
  profile: Profile | null;
}
