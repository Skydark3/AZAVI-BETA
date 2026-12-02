# Continuar AZAVI en Antigravity

> Documento histórico previo a React. Usar README.md y la documentación común: [estado](ESTADO-ACTUAL.md), [arquitectura](ARQUITECTURA.md), [roadmap](ROADMAP.md) y [validación](VALIDACION-FASE-1.md). Las rutas y comandos antiguos que siguen abajo ya no son vigentes; los originales están en `legacy/`.

Abre la carpeta que contiene `package.json`. No hace falta crear un proyecto de framework ni volver a generar el diseño.

## Contexto para el asistente

AZAVI conecta emprendedores con proveedores de empaques. El prototipo permite buscar, comparar y cotizar, y simular solicitudes entre emprendedor y proveedor. El flujo de producción y las cuentas todavía son locales, sin backend.

La fuente editable está en `public/`. La web usa HTML, CSS y JavaScript sin dependencias npm. `npm run dev` inicia el servidor local en http://localhost:5173. `npm run check` revisa sintaxis y `npm run build` prepara `dist/`.

## Primera tarea sugerida

Puedes pegar este texto al asistente:

> Este es el proyecto AZAVI, un marketplace de empaques. Primero lee README.md, public/index.html, public/style.css y public/app.js. Ejecuta npm run check y revisa el flujo actual. No hagas cambios todavía. Resume la estructura y las funciones existentes, y propón fases pequeñas para implementar cuentas de emprendedor/proveedor, base de datos, catálogo administrable y solicitudes reales. Conserva la identidad visual y evita reescribir toda la aplicación. Distingue las funciones actuales de las propuestas.

## Orden de trabajo

1. Ejecutar y revisar el prototipo con el equipo.
2. Confirmar catálogo, roles y reglas de negocio antes de escoger integraciones.
3. Implementar autenticación, permisos y datos persistentes.
4. Habilitar gestión de productos y solicitudes separadas por proveedor.
5. Integrar cotizaciones, notificaciones y estados reales.
6. Validar funcionalidad y seguridad antes de habilitar ventas.

Trabaja una fase por rama y revisa cada cambio. Los datos actuales de la demo no son datos comerciales reales.
