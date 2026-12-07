# AZAVIPACK · Marketplace de empaques

Fase 1 cerrada: interfaz migrada a Next.js App Router, React y TypeScript. Se conserva la marca visual AZAVI, su CSS, imágenes y funciones de demostración. La Fase 2A incorpora código de autenticación Supabase y perfil privado, con configuración/migración remota y validación real todavía pendientes. El catálogo, las cotizaciones y solicitudes siguen siendo demo; no hay pagos ni comunicaciones comerciales a proveedores.

## Ejecutar

Node.js 22 o superior y npm. Desde la raíz:

```sh
npm ci
npm run dev
```

Abrir http://localhost:3000. Si PowerShell bloquea `npm.ps1`, usar `npm.cmd` en todos los comandos; no hace falta cambiar políticas de ejecución.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm start
```

Pruebas de navegador sobre el build de producción:

```sh
npx playwright install chromium
npm run test:e2e
```

Playwright inicia y detiene su servidor si el puerto 3000 está libre. Cerrar otros servidores para asegurar que se prueba el build actual.

## Fuente común para Codex y Claude

- [Configuración manual Supabase 2A](docs/CONFIGURACION-SUPABASE-2A.md): SQL, URLs y plantillas de correo.
- [Validación Fase 2A](docs/VALIDACION-FASE-2A.md): evidencia local/remota y pendientes para cierre.

- [Estado actual](docs/ESTADO-ACTUAL.md): implementado, simulado y pendiente.
- [Arquitectura](docs/ARQUITECTURA.md): módulos y reglas futuras.
- [Roadmap](docs/ROADMAP.md): fases y decisiones comerciales.
- [Validación Fase 1](docs/VALIDACION-FASE-1.md): comprobaciones, límites y revisión.
- [Rediseño «Órbita»](docs/REDISENO-ORBITA.md): nueva dirección de arte migrada a la app, pruebas y pendientes.

## Dónde editar

| Ruta | Responsabilidad |
| --- | --- |
| `app/` | App Router, layout y composición en servidor |
| `app/globals.css` | Estilos de toda la app (dirección de arte «Órbita»): colores, letra, secciones, ventanas y formularios |
| `components/Movimiento.tsx` | Animación (GSAP + Lenis): firma de la portada y entradas por sección |
| `components/StaticSections.tsx` | Portada, beneficios, pasos, banda de proveedores y pie en servidor |
| `components/Catalog.tsx` | Cabecera, categorías, filtros, tarjetas y proveedores interactivos |
| `components/QuickQuote.tsx`, `WhatsAppFlotante.tsx` | Cotizador rápido y botón flotante de WhatsApp |
| `components/StoreProvider.tsx` | Estado React y sincronización con localStorage |
| `components/*Dialogs.tsx`, `QuoteForm.tsx` | Comparación, cotizador, solicitudes y perfiles demo |
| `modules/catalog/` | Datos tipados, búsqueda y cálculos |
| `modules/requests/` | Tipos demo y validación de persistencia |
| `public/assets/productos/` | Fotos recortadas de los empaques (webp) |
| `public/auth.css` | Estilo de las páginas de cuenta real |
| `public/style.css` | CSS anterior, ya sin uso (respaldo en `materiales/respaldo-antes-de-orbita/`) |
| `tests/` | Pruebas de lógica y navegador |
| `legacy/` | Fuentes históricas, fuera de la aplicación servida |

Los datos locales dependen del navegador y del origen. Para recuperar datos de una versión anterior debe usarse el mismo protocolo, host y puerto. Por ejemplo, `npm run dev -- --port 5173` si ese era el origen anterior. `localhost` y `127.0.0.1` no comparten almacenamiento. Se mantienen `azavi_cart`, `azavi_favorites`, `azavi_orders` y `azavi_profile`.

Las tipografías (Saira y Manrope) las sirve el propio sitio con `next/font`; no se piden a Google al navegar. Las referencias de imagen solo se previsualizan; no se suben ni se guardan. Usar datos ficticios.

No se publicó ni se hizo push. El antiguo `dist/` ya no representa la aplicación actual; la salida vigente de Next.js es `.next/`.
