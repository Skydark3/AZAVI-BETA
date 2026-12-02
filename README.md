# AZAVIPACK · Marketplace de empaques

Fase 1: interfaz migrada a Next.js App Router, React y TypeScript. Se conserva la marca visual AZAVI, su CSS, imágenes y funciones de demostración. Sin pagos, cuentas reales, base de datos ni comunicaciones a proveedores.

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

- [Estado actual](docs/ESTADO-ACTUAL.md): implementado, simulado y pendiente.
- [Arquitectura](docs/ARQUITECTURA.md): módulos y reglas futuras.
- [Roadmap](docs/ROADMAP.md): fases y decisiones comerciales.
- [Validación Fase 1](docs/VALIDACION-FASE-1.md): comprobaciones, límites y revisión.

## Dónde editar

| Ruta | Responsabilidad |
| --- | --- |
| `app/` | App Router, layout y composición en servidor |
| `components/StaticSections.tsx` | Portada, beneficios, banners, pasos y pie en servidor |
| `components/Catalog.tsx` | Cabecera, categorías, filtros, tarjetas y proveedores interactivos |
| `components/StoreProvider.tsx` | Estado React y sincronización con localStorage |
| `components/*Dialogs.tsx`, `QuoteForm.tsx` | Comparación, cotizador, solicitudes y perfiles demo |
| `modules/catalog/` | Datos tipados, búsqueda y cálculos |
| `modules/requests/` | Tipos demo y validación de persistencia |
| `public/style.css`, `public/assets/` | CSS e imágenes originales |
| `tests/` | Pruebas de lógica y navegador |
| `legacy/` | Fuentes históricas, fuera de la aplicación servida |

Los datos locales dependen del navegador y del origen. Para recuperar datos de una versión anterior debe usarse el mismo protocolo, host y puerto. Por ejemplo, `npm run dev -- --port 5173` si ese era el origen anterior. `localhost` y `127.0.0.1` no comparten almacenamiento. Se mantienen `azavi_cart`, `azavi_favorites`, `azavi_orders` y `azavi_profile`.

Las tipografías siguen cargándose desde Google Fonts, con alternativas locales. Las referencias de imagen solo se previsualizan; no se suben ni se guardan. Usar datos ficticios.

No se publicó ni se hizo push. El antiguo `dist/` ya no representa la aplicación actual; la salida vigente de Next.js es `.next/`.
