export interface Category {
  id: string;
  name: string;
  img: number;
}
export interface Supplier {
  id: number;
  name: string;
  initial: string;
  location: string;
  specialty: string;
  days: string;
  min: number;
}
export interface Product {
  id: number;
  name: string;
  category: string;
  image: number;
  supplier: number;
  price: number;
  min: number;
  material: string;
  size: string;
  weight: string;
  kraft: boolean;
  custom: boolean;
  days: string;
  badge: string;
}
export const categories: Category[] = [
  {
    id: "pizza",
    name: "Para pizzas",
    img: 0,
  },
  {
    id: "cake",
    name: "Para tortas",
    img: 1,
  },
  {
    id: "dessert",
    name: "Para postres",
    img: 4,
  },
  {
    id: "chicken",
    name: "Para pollerías",
    img: 3,
  },
  {
    id: "fast",
    name: "Comida rápida",
    img: 3,
  },
  {
    id: "custom",
    name: "Personalizados",
    img: 5,
  },
];
export const suppliers: Supplier[] = [
  {
    id: 1,
    name: "Kraft & Co.",
    initial: "k.",
    location: "Ate, Lima",
    specialty: "Cajas y empaques de cartón",
    days: "5–6 días",
    min: 50,
  },
  {
    id: 2,
    name: "Empaques del Sol",
    initial: "es",
    location: "Los Olivos, Lima",
    specialty: "Packaging para repostería",
    days: "4–6 días",
    min: 50,
  },
  {
    id: 3,
    name: "Forma Packaging",
    initial: "fp",
    location: "Surquillo, Lima",
    specialty: "Bolsas y empaques personalizados",
    days: "6–8 días",
    min: 100,
  },
];
export const products: Product[] = [
  {
    id: 1,
    name: "Caja para pizza kraft",
    category: "pizza",
    image: 0,
    supplier: 1,
    price: 1.8,
    min: 50,
    material: "Cartón microcorrugado",
    size: "32 × 32 × 4 cm",
    weight: "320 g/m²",
    kraft: true,
    custom: true,
    days: "5–6 días",
    badge: "Personalizable",
  },
  {
    id: 2,
    name: "Caja para torta con ventana",
    category: "cake",
    image: 1,
    supplier: 2,
    price: 3.5,
    min: 50,
    material: "Cartulina dúplex + PET",
    size: "26 × 26 × 15 cm",
    weight: "350 g/m²",
    kraft: false,
    custom: true,
    days: "4–6 días",
    badge: "Desde 50 unidades",
  },
  {
    id: 3,
    name: "Bolsa kraft con asas",
    category: "custom",
    image: 2,
    supplier: 3,
    price: 1.2,
    min: 100,
    material: "Papel kraft",
    size: "26 × 12 × 32 cm",
    weight: "150 g/m²",
    kraft: true,
    custom: true,
    days: "6–8 días",
    badge: "Personalizable",
  },
  {
    id: 4,
    name: "Box para hamburguesa",
    category: "fast",
    image: 3,
    supplier: 1,
    price: 0.85,
    min: 50,
    material: "Cartulina kraft",
    size: "14 × 14 × 8 cm",
    weight: "300 g/m²",
    kraft: true,
    custom: true,
    days: "5–6 días",
    badge: "Desde 50 unidades",
  },
  {
    id: 5,
    name: "Caja para postres con ventana",
    category: "dessert",
    image: 4,
    supplier: 2,
    price: 1.9,
    min: 50,
    material: "Cartulina kraft + PET",
    size: "20 × 12 × 5 cm",
    weight: "300 g/m²",
    kraft: true,
    custom: true,
    days: "4–6 días",
    badge: "Para tu pastelería",
  },
  {
    id: 6,
    name: "Caja de envío personalizada",
    category: "custom",
    image: 5,
    supplier: 3,
    price: 3.2,
    min: 100,
    material: "Cartón microcorrugado",
    size: "25 × 18 × 8 cm",
    weight: "380 g/m²",
    kraft: false,
    custom: true,
    days: "6–8 días",
    badge: "Tu marca aquí",
  },
  {
    id: 7,
    name: "Caja kraft para pollo",
    category: "chicken",
    image: 3,
    supplier: 1,
    price: 2.4,
    min: 50,
    material: "Cartulina kraft",
    size: "24 × 18 × 10 cm",
    weight: "350 g/m²",
    kraft: true,
    custom: false,
    days: "5–6 días",
    badge: "Para llevar",
  },
  {
    id: 8,
    name: "Caja para pizza familiar",
    category: "pizza",
    image: 0,
    supplier: 3,
    price: 2.3,
    min: 100,
    material: "Cartón microcorrugado",
    size: "38 × 38 × 4 cm",
    weight: "350 g/m²",
    kraft: true,
    custom: true,
    days: "6–8 días",
    badge: "Personalizable",
  },
];
