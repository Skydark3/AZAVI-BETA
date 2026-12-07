# Rediseño «Órbita» · reporte de la migración

Fecha: 7 de diciembre de 2026 · Estado: **migrado y verificado en local, sin commit ni publicación**.

## 1. Resumen

La dirección de arte «Órbita», aprobada como muestra HTML, ya forma parte de la aplicación real (Next.js 16, React 19, TypeScript). Ya no es una página aparte: cada sección es un componente de React, los estilos están en `app/globals.css` y la animación vive en `components/Movimiento.tsx`.

Se conservaron todas las funciones de la demo: catálogo, búsqueda, filtros, favoritos, comparación, cotizador, carrito, solicitudes, perfiles demo, privacidad, cuenta real con Supabase y los datos en `localStorage`. Las 19 pruebas de lógica y las 26 de navegador pasan.

## 2. Cómo llegamos aquí

| Paso | Resultado |
| --- | --- |
| 1. Primera propuesta, «Pliegue» | Rechazada: demasiado simple y con aspecto «robotizado». |
| 2. Segunda propuesta, «Órbita» | Aprobada: oscura, futurista, con el naranja del logo encendido como luz. |
| 3. Migración a la app | Hecha: este documento. |

Decisiones del cliente que se respetan:
- Naranja del logo **#C25E11**, con las letras en crema **#FEE0B0**.
- Botón principal «Explorar y cotizar empaques»; el acceso de proveedores queda como acción secundaria.
- WhatsApp **+51 922 276 264**.

## 3. Dirección de arte en la app

**Idea:** el empaque es el centro y los productos giran a su alrededor. La portada cuenta «del plano a tu empaque».
1. Un sol naranja se enciende y se abren las órbitas.
2. El plano (troquel) de la caja se dibuja con luz.
3. Un haz lo escanea y aparece la caja real.
4. Los productos entran en órbita.
5. Una estela de luz lleva la mirada hasta el botón principal, que se enciende.

**Ritmo de la página:** las secciones alternan fondo oscuro y claro (las claras van con esquinas redondeadas).

| Orden | Sección | Fondo |
| --- | --- | --- |
| 1 | Portada | oscuro |
| 2 | Categorías | oscuro |
| 3 | Catálogo | claro |
| 4 | Beneficios | oscuro |
| 5 | Cotizador rápido («Personaliza») | claro |
| 6 | Cómo funciona | oscuro |
| 7 | Proveedores | claro |
| 8 | Banda «¿Fabricas empaques?» | oscuro |
| 9 | Pie | oscuro |

**Colores** (variables en `app/globals.css`; contrastes revisados):

| Variable | Color | Uso |
| --- | --- | --- |
| `--noche` | #0E0906 | Fondo oscuro principal |
| `--brand` | #C25E11 | Naranja del logo |
| `--luz` / `--cta` | #F4812A | Naranja encendido y botón principal (letra #1A0F08, contraste 7,2:1) |
| `--crema` | #FEE0B0 | Titulares sobre oscuro |
| `--texto-osc` | #D9C8B4 | Texto sobre oscuro |
| `--hueso` | #F6EFE5 | Fondo de las secciones claras |
| `--tinta` | #1C120B | Texto sobre claro |
| `--brand-txt` | #A5500E | Naranja para texto sobre claro (4,9:1) |
| `--wa` | #25D366 | WhatsApp |

**Tipografías:** las sirve el propio sitio con `next/font`; ya no se piden a Google Fonts al navegar.
- **Saira:** titulares condensados en mayúsculas y etiquetas anchas.
- **Manrope:** texto corrido.

**Logo:** las letras de AZAVI se calcaron como vectores (`components/logoPaths.ts`). Se usan en el menú, el pie (versión gigante con brillo), el plano de la caja y las páginas de cuenta. El ícono de la pestaña ahora es el pico de la «A» en naranja.

## 4. Qué cambió en el código

### Archivos nuevos

| Archivo | Para qué sirve |
| --- | --- |
| `app/globals.css` | Todos los estilos de la app: colores, letra, secciones, tarjetas, ventanas, formularios y versiones para celular y escritorio. Reemplaza a `public/style.css`. |
| `components/Movimiento.tsx` | Animación con GSAP 3.13.0 (ScrollTrigger, SplitText) y Lenis 1.3.11. Detalle en la sección 5. |
| `components/QuickQuote.tsx` | Cotizador rápido de la caja personalizada. Usa las mismas reglas de precio que el cotizador del producto y agrega a la misma solicitud. Incluye el enlace «Cotizar por WhatsApp» con el pedido ya escrito. |
| `components/WhatsAppFlotante.tsx` | Botón flotante de WhatsApp. Aparece después del botón principal y se oculta donde ya hay WhatsApp (cotizador, banda de proveedores, pie) o cuando la barra de comparación está abierta. |
| `components/Logo.tsx`, `components/logoPaths.ts` | Logo vectorial. |
| `modules/contact.ts` | Número de WhatsApp y armado de enlaces `wa.me`, en un solo lugar. |
| `public/assets/productos/*.webp` | Seis fotos recortadas de empaques (84 KB en total). |
| `public/assets/escena-*.webp` | Foto de fondo de la banda de proveedores. |

### Archivos modificados

| Archivo | Cambio |
| --- | --- |
| `app/layout.tsx` | Fuentes con `next/font`, color de tema #0E0906 y marca `no-js` → `js` antes de pintar. Si no carga JavaScript, la página se ve completa y quieta. |
| `app/page.tsx` | Nuevo orden de secciones; se agregan el cotizador rápido, WhatsApp, el movimiento y el enlace «Saltar al catálogo». |
| `components/Catalog.tsx` | Menú fijo de vidrio con buscador, «Vende en Azavi», cuenta y carrito. Submenú con «Mis solicitudes» y «Cuenta real» primero, para que se vean en el celular. Categorías con foto y conteo; tarjetas nuevas (la caja personalizada es una tarjeta destacada oscura); filtros laterales; proveedores. |
| `components/StaticSections.tsx` | Portada con la escena en órbita, beneficios, cómo funciona con línea de luz, banda «¿Fabricas empaques?» y pie. Se quitó el banner de personalización: lo reemplaza el cotizador rápido. |
| `components/Icon.tsx` | Íconos nuevos: flecha, diagonal, más, check, corazón, reloj, subir, WhatsApp y otros. |
| `components/DemoDialogs.tsx` | La ventana no deja desplazar la página de atrás. Texto de privacidad actualizado: las fuentes ahora son locales y se menciona WhatsApp. |
| `modules/catalog/logic.ts` y `tests/logic.test.ts` | Filtro nuevo de **precio máximo por unidad**, con su prueba. |
| `modules/catalog/data.ts` | La categoría «Comida rápida» usa la foto de la bolsa. |
| `app/auth/layout.tsx`, `app/cuenta/page.tsx`, `public/auth.css` | Las páginas de cuenta real usan el logo y el estilo nuevos (fondo oscuro y tarjeta clara). |
| `app/icon.svg` | Ícono de pestaña con la marca. |
| `tsconfig.json` | Excluye `materiales/`, para que el respaldo no se revise como código. |
| `playwright.config.ts` | Tiempo máximo por prueba de 30 s a 60 s. Motivo en la sección 6. |
| `package.json` | Dependencias `gsap` 3.13.0 y `lenis` 1.3.11, en versión exacta. |
| `README.md`, `docs/ESTADO-ACTUAL.md` | Referencias a los archivos nuevos y a este reporte. |

### Funciones nuevas visibles para el usuario

- Filtro por **precio máximo por unidad**, con barras que muestran cuántos empaques hay en cada rango.
- Filtro por **proveedor**, siempre visible en el panel de filtros.
- **Cotizador rápido** con:
  - acabado: personalizado, kraft o blanco;
  - cantidad: 100, 500, 1,000 o más de 1,000;
  - foto de referencia;
  - total animado;
  - «Agregar a mi cotización» y «Cotizar por WhatsApp».
- **WhatsApp:**
  - botón flotante;
  - enlace en la banda de proveedores;
  - número en el pie.

## 5. Movimiento y accesibilidad

- **Firma de la portada (unos 3,5 s):**
  - Se salta con un toque, una tecla, la rueda o al entrar a un campo.
  - No se reproduce si la portada no está a la vista al cargar (por ejemplo, al recargar a media página).
- **Una entrada por sección:**
  - los titulares suben línea por línea;
  - las categorías se elevan en cascada;
  - las tarjetas del catálogo aparecen con un fundido y la foto sube dentro de cada una, así los botones no se mueven;
  - los beneficios se encienden;
  - el cotizador se arma por partes;
  - la línea de «Cómo funciona» avanza con el scroll;
  - los hilos de luz de la banda de proveedores se trazan;
  - un brillo recorre el logo del pie.
- **Desplazamiento suave** con Lenis. Se detiene mientras hay una ventana abierta.
- **Ahorro de energía:**
  - Con una ventana abierta, todo el movimiento de fondo se pausa.
  - Los cometas, los brillos y los objetos flotantes se pausan cuando su sección no se ve.
  - El paralaje con el mouse deja de repintar cuando el mouse está quieto.
- **«Reducir movimiento»** (ajuste del sistema): sin desplazamientos; todo aparece con un fundido o directamente en su lugar.
- **Sin JavaScript:** la página se ve completa. Los estados ocultos solo existen cuando hay JavaScript, y una animación de rescate los muestra a los 3 s si algo falla.
- **Se mantienen:**
  - los nombres accesibles de todos los botones que usan las pruebas;
  - el foco visible;
  - las áreas táctiles de 44 px;
  - la trampa de foco de las ventanas;
  - un solo aviso `role="status"`.

## 6. Verificación

| Comprobación | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores |
| `npm run lint` | Sin errores ni avisos |
| `npm test` (lógica) | 19/19 aprobadas (incluye la prueba nueva del filtro de precio) |
| `npm run build` | Correcto |
| Pruebas de navegador (Playwright, escritorio 1280×720 y celular 390×844) | 26/26 aprobadas en las 6 últimas ejecuciones completas seguidas |
| Revisión visual (1440 y 390, con y sin «Reducir movimiento») | Sin desborde horizontal, sin contenido oculto y sin errores en consola |

**Dos aclaraciones sobre las pruebas de navegador:**

1. **Se ejecutaron en el puerto 3100.**
   - En el puerto 3000 quedó corriendo un servidor `next` antiguo (proceso 9604), iniciado antes de esta sesión con un build anterior. Las pruebas lo reutilizaban y fallaban porque la página no se activaba.
   - No tuve permiso para cerrarlo, así que corrí las mismas pruebas con una configuración temporal en el puerto 3100. Ya la borré.
   - **Antes de `npm run test:e2e`, cierren ese servidor** (o reinicien la terminal donde corre).
2. **El tiempo máximo por prueba subió de 30 s a 60 s** (`playwright.config.ts`).
   - La prueba larga de `marketplace.spec.ts` (2 recargas, unas 60 acciones) tarda unos 7 s sola.
   - Con 6 navegadores sin GPU a la vez llegaba a 30 s por el costo de pintar la animación, aunque cada paso funcionaba.
   - Antes de subir el límite se optimizó el movimiento: entrada de tarjetas sin desplazamiento, pausas con ventana abierta o fuera de vista, y salto de la firma si ya se está usando la página.
   - No se cambió ninguna verificación de las pruebas.
   - Es una decisión revisable: la alternativa es bajar la cantidad de navegadores en paralelo (`workers`).

## 7. Respaldo y cómo volver atrás

- **Respaldo:** `materiales/respaldo-antes-de-orbita/` guarda los archivos tal como estaban antes de la migración (app, componentes, `style.css`, `auth.css`, `package.json`).
- **Muestra aprobada:** `materiales/direccion-de-arte/` conserva la muestra HTML de referencia, con sus capturas.
- **Commit:** **no se hizo commit.** El árbol de trabajo también incluye cambios anteriores sin commit (la Fase 2A de Supabase). **Recomendación:** hacer un commit de recuperación lo antes posible, idealmente en dos partes (Fase 2A por un lado, rediseño por otro).

## 8. Pendientes y datos por validar

**Datos y contenido (los decide el negocio):**
- Fotos reales de los productos. Las actuales son ilustrativas, recortadas de imágenes generadas para la demo.
- Archivo original del logo (SVG o AI). El actual es un calco: conviene reemplazarlo por el oficial.
- Proveedores, precios y plazos reales. Todos los del catálogo y del cotizador son de demostración.
- Frases de la portada por confirmar: «desde S/ 3.20 c/u», «Desde 50 u.», «Cotiza en segundos».
- Flujo de pedido: hoy conviven la solicitud en la web (carrito demo) y WhatsApp. Definir cuál es el principal y qué debe pasar con cada uno.

**Técnico:**
- Borrar `public/style.css` y `public/assets/hero.png` / `products.png`, que ya no se usan (están en el respaldo).
- Probar en Safari/iPhone, Firefox, Android real y con lector de pantalla.
- Medir el rendimiento en un celular de gama baja (Lighthouse) y ajustar si hace falta.
- Fase 2A de Supabase: sigue pendiente su validación remota (ver `ESTADO-ACTUAL.md`).

## 9. Cómo verlo en local

```bash
npm install
npm run build
npm run start            # http://localhost:3000 (cerrar antes el servidor viejo del puerto 3000)
# o, sin cerrarlo:
npm run start -- --port 3100   # http://localhost:3100
```
