import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "../public/style.css";
export const viewport: Viewport = { themeColor: "#db522e" };
export const metadata: Metadata = {
  title: "AZAVI — El empaque ideal para tu negocio",
  description:
    "Explora, compara y cotiza empaques de distintos proveedores. Prototipo de AZAVIPACK.",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
