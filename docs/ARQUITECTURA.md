# Arquitectura compartida

## Implementado

`app/layout.tsx` aplica metadatos y CSS original. `app/page.tsx` compone componentes servidor y las islas cliente bajo StoreProvider. Las secciones estáticas se renderizan en servidor; sus botones Action son componentes cliente que consumen el contexto. React administra formularios, listas y diálogos. DOM limitado a APIs nativas de diálogo, foco, desplazamiento y archivos.

`modules/catalog/data.ts` define productos, categorías y proveedores. `logic.ts` contiene búsqueda, filtros y estimaciones puras. `modules/requests/types.ts` describe las estructuras heredadas de demostración; `storage.ts` valida las claves originales. `orders` es un nombre histórico y no representa pedidos comerciales. IdentityDialogs y RequestDialogs contienen flujos locales.

El estado vacío inicial es idéntico en servidor y navegador. Tras montar se recupera el almacenamiento y se habilita la persistencia. No se escribe antes de leer. Los contenidos inválidos se descartan defensivamente. Si una escritura falla se mantiene el estado de sesión y se avisa. localStorage no ofrece transacciones entre claves ni garantías comerciales. No hay sincronización en vivo entre pestañas.

No hay operaciones comerciales del servidor en Fase 1. App Router prepara el punto de entrada para implementarlas después; no se añadieron endpoints ficticios ni conexiones a Supabase.

## Objetivo pendiente

Frontend Next.js + React + TypeScript. Operaciones de servidor en Next.js; PostgreSQL mediante Supabase, Supabase Auth y Supabase Storage en fases posteriores. Organización por catálogo, identidad, proveedores, solicitudes, cotizaciones y pedidos. Separar entidades comerciales de los tipos demo cuando se incorporen.

## Reglas futuras obligatorias (no implementadas)

- Compradores, proveedores y administradores tendrán permisos distintos. Un usuario no podrá asignarse permisos de administrador.
- Cada proveedor accederá únicamente a sus productos y solicitudes, con autorización en servidor y políticas de acceso a datos.
- Una solicitud con productos de varios proveedores se dividirá por proveedor en el servidor.
- Precios confirmados y permisos se validarán en servidor; no confiar en importes del cliente o localStorage.
- Las cotizaciones tendrán versiones y vencimiento. El comprador aceptará una versión concreta y vigente.
- La aceptación generará un pedido para ese proveedor. Una aceptación repetida no creará pedidos duplicados: requerirá idempotencia y restricciones transaccionales.
- Las condiciones aceptadas conservarán un historial. Aceptar una cotización no significa que el pedido esté pagado.
- Los archivos de referencia tendrán acceso privado y autorización por recurso.
- Los datos demo no se cargarán como registros comerciales reales ni se importarán automáticamente desde localStorage.
- La primera versión comercial no incluirá pagos en línea.

## Flujo comercial confirmado

Explorar varios proveedores → configurar productos, cantidades y acabados → enviar solicitud → separar en servidor por proveedor → cada proveedor cotiza → comprador acepta una versión vigente concreta → crear pedido de ese proveedor. Este flujo guía el desarrollo futuro; la simulación conserva el comportamiento del prototipo.
