# Roadmap

## Fase 1 · Migración de interfaz

**Cerrada el 2 de diciembre de 2026**, aprobada mediante revisión independiente como migración del prototipo: App Router, React, TypeScript, componentes, datos tipados, estado, persistencia defensiva y pruebas. Diseño y funciones de demostración conservados. Los tres hallazgos de persistencia, eliminación y foco fueron corregidos y verificados independientemente.

Build, tipos y lint aprobados; 14 pruebas de lógica aprobadas; 10 escenarios de navegador en dos tamaños, con 20 ejecuciones aprobadas en Chromium. Comprobaciones y evidencia en VALIDACION-FASE-1.md. Pendientes de compatibilidad y accesibilidad: Firefox, Safari, dispositivos físicos y lectores de pantalla.

Todo sigue siendo una demostración local. El cierre no implica preparación comercial ni autoriza avanzar a Supabase. Las fases siguientes permanecen pendientes; este cierre solo incorpora documentación y un punto de recuperación local en Git.

## Fase 2 · Identidad y proveedores (pendiente)

### Fase 2A · Auth y perfil privado (implementación preparada, no cerrada)

Preparados clientes SSR/navegador, Proxy/cookies, rutas y formularios de Auth, cuenta privada y migración de profiles con RLS y privilegios por columna. La migración se probó en PostgreSQL local, no se aplicó al proyecto remoto. Auth remoto responde y mantiene confirmación de correo, pero faltan el esquema remoto, configuración de URLs/plantillas y pruebas reales de registro, confirmación, recuperación, sesiones y aislamiento de dos cuentas. Ver CONFIGURACION-SUPABASE-2A.md y VALIDACION-FASE-2A.md.

### Fase 2B · Empresas y proveedores (pendiente)

Supabase Auth, PostgreSQL, roles y autorización en servidor. Separar productos y solicitudes por proveedor e impedir autoasignación de administrador. Incorporar catálogo real sin convertir datos demo en registros comerciales.

## Fase 3 · Solicitudes y archivos (pendiente)

Operaciones de servidor Next.js, validación de entrada y separación de solicitudes por proveedor en una operación consistente. Archivos privados en Supabase Storage con permisos por recurso. Definir comunicaciones y manejo de fallos.

## Fase 4 · Cotizaciones y pedidos (pendiente)

Versiones, vencimiento, aceptación de versión vigente, validación de precio y autorización en servidor, pedido por proveedor e idempotencia. Historial de condiciones y auditoría. Sin pagos en línea: aceptación y estado de pago son conceptos distintos.

## Decisiones comerciales por confirmar

- Mercado, moneda y datos fiscales; se preserva la demo en soles peruanos.
- Impuestos, envío, vigencia, descuentos y plazos confirmados.
- Condiciones de pago fuera de línea y quién registra/verifica el pago.
- Cambios, cancelación, cotizaciones parciales o rechazadas.
- Incorporación de proveedores, notificaciones y retención de archivos.

Estas decisiones no impiden la migración; deben resolverse antes de operar comercialmente.
