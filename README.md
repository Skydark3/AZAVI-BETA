# AZAVI · Marketplace de empaques

Proyecto editable para continuar el prototipo de AZAVI desde Antigravity, VS Code u otro editor, y guardarlo en un repositorio propio de GitHub.

## Ejecutar en tu PC

Requisitos: Node.js 22 o superior con npm y, para subir el código, Git.

1. Extrae el ZIP. Abre la carpeta `azavi-marketplace` que contiene este `package.json` como proyecto en Antigravity.
2. Abre una terminal dentro de esa carpeta.
3. Comprueba `node -v` y `npm -v`.
4. Ejecuta:

```bash
npm run dev
```

5. Abre http://localhost:5173 en tu navegador.
6. Edita, guarda y recarga el navegador para ver cambios. Detén el servidor con Ctrl+C.

No necesitas ejecutar `npm install`: esta versión no tiene dependencias externas de npm. Si PowerShell bloquea `npm.ps1`, usa `npm.cmd run dev` o una terminal CMD; no es necesario cambiar la política de ejecución.

## Dónde editar

| Archivo | Contenido |
| --- | --- |
| `public/index.html` | Estructura, secciones y textos de la tienda |
| `public/style.css` | Colores, tipografías y diseño responsive |
| `public/app.js` | Catálogo, proveedores, filtros, cotizador y solicitudes |
| `public/assets/` | Imágenes incluidas en el proyecto |
| `scripts/serve.mjs` | Servidor para desarrollo local |
| `scripts/build.mjs` | Copia los archivos a `dist/` para publicar |
| `docs/PROTOTIPO-ORIGINAL.md` | Contexto y validaciones de la versión original |
| `docs/GITHUB.md` | Pasos para crear el repositorio del equipo |
| `docs/CONTINUAR-EN-ANTIGRAVITY.md` | Contexto y tareas para continuar con el asistente |

Los archivos de `public/` mantienen el código y las imágenes de la primera versión publicada. No se ha migrado a React, Next.js o Angular.

## Comprobar y preparar una publicación

```bash
npm run check
npm run build
```

`check` verifica sintaxis JavaScript; no sustituye las pruebas funcionales en el navegador. `build` copia `public/` a `dist/`. Edita siempre `public/`: el siguiente build reemplaza `dist/`.

En un hosting estático, el directorio de publicación sería `dist`. Subir el código a GitHub no publica automáticamente la web.

## Funciones de esta versión

- Catálogo de ocho empaques y seis categorías.
- Búsqueda, filtros, orden y favoritos.
- Comparación de hasta tres productos.
- Cotizador por cantidad y acabado.
- Carrito de solicitudes y formulario de demostración.
- Perfiles locales de emprendedor y proveedor.
- Panel para simular cotización, aceptación, producción y entrega.
- Diseño adaptable a escritorio y móvil.

## Alcance actual

Es un prototipo frontend. Productos, precios, proveedores e imágenes son referenciales. No hay autenticación real, base de datos compartida, cobros, correos, inventario real ni envío de pedidos. Los datos de prueba se guardan en `localStorage`, por navegador y origen; no pasan del sitio alojado a localhost ni se comparten entre integrantes del equipo. Las imágenes de referencia cargadas por el usuario solo se previsualizan.

Las imágenes están incluidas. Las tipografías se cargan desde Google Fonts; sin conexión se utiliza la tipografía alternativa. La pantalla de acceso de ChatGPT pertenece al alojamiento en Sites y no forma parte del código exportado; en localhost abre directamente la demo.

Este proyecto es una copia independiente. Los cambios en Antigravity/GitHub no actualizan automáticamente el sitio original, y los cambios en Sites no actualizan este repositorio.

## Antes de operar con clientes

La siguiente fase requiere definir e implementar cuentas y permisos, base de datos, catálogo real administrable, separación de solicitudes por proveedor, cotizaciones confirmadas, comunicaciones y el proceso comercial. Mantener las funciones como demostración hasta completar esas integraciones.
