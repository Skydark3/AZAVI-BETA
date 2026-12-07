# Estado actual de AZAVIPACK

Actualizado: 5 de diciembre de 2026. Fuente común para Codex y Claude junto a ARQUITECTURA.md, ROADMAP.md, VALIDACION-FASE-1.md y VALIDACION-FASE-2A.md.

## Rediseño «Órbita» · migrado a la app (7 de diciembre de 2026)

La dirección de arte «Órbita» (oscura, naranja del logo como luz, productos en órbita) ya está en los componentes de Next.js/React; dejó de ser una muestra HTML. Se conservan todas las funciones y pruebas. Detalle, archivos, pruebas y pendientes en [REDISENO-ORBITA.md](REDISENO-ORBITA.md). Sin commit todavía: respaldo de los archivos anteriores en `materiales/respaldo-antes-de-orbita/`.

## Fase 2A · Código preparado, validación remota pendiente

Clientes Supabase de navegador y servidor separados, cookies y renovación en Proxy de Next.js 16. Autenticación por correo/contraseña: registro, confirmación, acceso, recuperación/actualización, cierre de sesión y página privada `/cuenta`. Se verifica `getUser` en servidor antes de leer o modificar el perfil; no se usa el perfil demo como autorización ni se comparten clientes con sesión entre peticiones. Las respuestas de cuenta/autenticación no se cachean.

Migración preparada: `supabase/migrations/202612050001_private_profiles.sql`. Probada en PostgreSQL local en memoria con dos identidades y roles normales; **no aplicada al proyecto remoto**. Creación diferida del perfil tras identidad verificada, con reintento e idempotencia y sin trigger que pueda bloquear el registro de Auth por metadatos inválidos.

La comprobación remota de solo lectura devuelve Auth disponible, confirmación de correo activada y `PGRST205` para profiles. Falta aplicar la migración/configuración remota y completar los flujos reales de correo y las pruebas de dos cuentas. Fase 2A **no cerrada**. Pasos en CONFIGURACION-SUPABASE-2A.md; resultados y pendientes en VALIDACION-FASE-2A.md. El cierre de Fase 1 permanece vigente.

El enlace «Cuenta real» abre la ruta protegida. «Mi cuenta» del prototipo y los registros demo conservan su comportamiento local, explícitamente identificado dentro de sus recorridos. Eliminar la demo no elimina una cuenta Supabase; no se importan automáticamente perfiles ni solicitudes demo.

## Cierre de Fase 1

Fase 1 cerrada y aprobada mediante revisión independiente como migración del prototipo a Next.js, React y TypeScript. Build, validación de tipos y lint aprobados; 14 pruebas de lógica aprobadas; 10 escenarios distintos de navegador en dos tamaños (1 280 × 720 y 390 × 844), con 20 ejecuciones aprobadas en Chromium.

Los tres hallazgos de recuperación de datos inválidos, eliminación efectiva de datos y foco en transiciones de diálogo fueron corregidos y verificados independientemente. La evidencia y los límites están en VALIDACION-FASE-1.md. Quedan pendientes Firefox, Safari, dispositivos físicos y lectores de pantalla.

El cierre se refiere exclusivamente a la migración: todo sigue siendo una demostración local y no está habilitado para operar comercialmente. No se inició la fase de Supabase. Se prepara un punto de recuperación local en Git, sin push ni publicación.

## Estado encontrado

Repositorio limpio al iniciar, sin AGENTS.md ni CLAUDE.md. HTML, CSS y JavaScript sin framework; ocho productos, seis categorías y tres proveedores ficticios. Comprobación de sintaxis y build estático originales ejecutados correctamente antes de editar. No existía migración parcial.

## Implementado en Fase 1

- Next.js 16, React 19, TypeScript estricto y App Router; versiones concretas en package-lock.json.
- Composición y secciones estáticas en servidor, interacciones en componentes cliente con estado React.
- Identidad visual, textos, CSS adaptable y dos imágenes locales originales. Sin Tailwind.
- Datos tipados, búsqueda insensible a acentos, categorías, filtro por proveedor, filtros combinables, orden, favoritos y estado vacío.
- Comparación de dos a tres productos. Cotizador por acabado y cantidades enteras entre el mínimo del producto y 100 000.
- Descuentos originales: 8% desde 500 y 15% desde 1 000; redondeo del precio unitario antes del total.
- Referencia PNG/JPG/WebP hasta 5 MB con previsualización temporal y liberación de URL.
- Carrito, formularios de perfiles, solicitudes y estados en React. Diálogo nativo con Escape, cierre exterior y restauración de foco.
- Lectura de localStorage después de montar y escritura solo después de leer. Validación de estructuras, productos, acabados y cantidades. Precios demo recalculados al recuperar datos. Aviso de fallos de escritura.
- Se conservan las claves `azavi_cart`, `azavi_favorites`, `azavi_orders`, `azavi_profile`. Para recuperar datos previos debe usarse el mismo navegador, protocolo, host y puerto.
- Originales archivados en `legacy/`. La aplicación no usa iframe ni inyección HTML ni ejecuta el JavaScript antiguo.

## Simulado

Productos, proveedores, precios, plazos e imágenes referenciales. Favoritos, carrito, perfil y solicitudes solo en el navegador. El perfil no autentica ni otorga permisos. El panel proveedor es compartido y muestra todas las solicitudes locales. Solicitada → Cotizada → Aceptada → En producción → Entregada son estados de demostración, sin cotización versionada ni pedido comercial. Aceptar no significa pagar. Las referencias de imagen no se conservan; solo puede guardarse su nombre.

## Pendiente

Validación remota completa de Fase 2A; empresas y permisos comerciales por proveedor, separación de solicitudes en servidor, archivos privados, cotizaciones confirmadas y versionadas, pedidos reales, notificaciones y auditoría. El perfil privado de Fase 2A no implementa los permisos comerciales futuros de ARQUITECTURA.md.

## Decisiones comerciales por confirmar

Impuestos, envío, vigencia, condiciones y canales de pago fuera de línea, cancelación, cambios de condiciones, onboarding de proveedores y campos definitivos. Se mantiene la moneda y ubicación referencial original (S/ y Lima, Perú); confirmar mercado antes de operar.
