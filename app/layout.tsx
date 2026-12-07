import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Manrope, Saira } from "next/font/google";
import "./globals.css";

/* Saira: titulares condensados y etiquetas anchas (eje de ancho variable).
   Manrope: texto corrido. Las sirve el propio sitio (next/font). */
const saira = Saira({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--fuente-saira",
  display: "swap",
});
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--fuente-manrope",
  display: "swap",
});

export const viewport: Viewport = { themeColor: "#0E0906" };
export const metadata: Metadata = {
  title: "AZAVI — Todo tu empaque, en un solo lugar",
  description:
    "Encuentra, compara y cotiza empaques de distintos proveedores en Lima. Prototipo de AZAVIPACK.",
};

/* Marca la página como «con JavaScript» antes de pintar: los estados ocultos del
   intro solo existen con JS, y una animación de rescate los muestra a los 3 s. */
const marcarJs = "document.documentElement.classList.replace('no-js','js')";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="es"
      className={`no-js ${saira.variable} ${manrope.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: marcarJs }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
