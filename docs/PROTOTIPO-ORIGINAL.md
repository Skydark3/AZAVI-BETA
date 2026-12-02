# AZAVI · Prototipo de marketplace

> Referencia histórica. La aplicación vigente usa Next.js y React. Consultar [estado](ESTADO-ACTUAL.md), [arquitectura](ARQUITECTURA.md), [roadmap](ROADMAP.md) y [validación](VALIDACION-FASE-1.md). Los comandos y rutas del prototipo que siguen abajo no están vigentes.

Primera versión basada en AZAVI SPRINT.pdf (fase 1 de validación). HTML, CSS y JavaScript sin build. Servir `dist/`.

Incluye seis categorías, ocho productos ilustrativos, búsqueda, filtros, orden, favoritos, comparación de hasta tres productos, perfiles referenciales de proveedores, cotizador con cantidades y acabados, carrito, solicitudes locales y simulación de estados del proveedor. Diseño responsive.

Los datos comerciales son ficticios. No hay autenticación, cobros, inventario real, correo, despacho ni envío de solicitudes. Los perfiles, favoritos, carrito y solicitudes usan localStorage. Las imágenes de referencia solo se previsualizan. El panel de proveedor comparte todos los datos locales de demostración, no implementa autorización.

## Validación

- `node --check dist/app.js`.
- Prueba visual de escritorio y viewport de 390 px mediante iframe de QA temporal, eliminado antes de publicación.
- Búsqueda de pizza devuelve 2 productos.
- Comparación de 2 productos muestra materiales, dimensiones, precios, mínimos y tiempos.
- Cotización de 500 cajas kraft personalizadas: precio unitario S/ 2.07 y total S/ 1035.00.
- Carrito, formulario con datos ficticios, persistencia local, panel proveedor y cambio Solicitada → Cotizada verificados.

## Recursos visuales

`dist/assets/hero.png` y `dist/assets/products.png` se crearon con image_gen (herramienta integrada). No representan inventario real.

Prompt hero: fotografía de estudio de caja pizza kraft abierta, bolsa kraft con asas, caja blanca para torta con ventana, caja takeaway, vaso papel y caja terracota AZAVI; fondo arena, luz suave, textura de papel, composición editorial.
Prompt catálogo: seis fotografías en cuadrícula 3 × 2 con fondo claro idéntico: caja pizza, caja torta, bolsa kraft, caja takeaway, caja postres con ventana y caja de envío terracota AZAVI. Se muestra cada celda mediante CSS background-position.

## Siguiente fase

Incorporar catálogo real, cuentas con roles, almacenamiento en servidor, separación de solicitudes por proveedor, cotizaciones editables, políticas comerciales y canales de notificación antes de operar comercialmente.
