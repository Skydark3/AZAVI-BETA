# Validación Fase 2A · Supabase Auth y perfil privado

Fecha: 5 de diciembre de 2026. Base de recuperación: `d807fad0c638ce5d34b0fc9d6eadd8c960dec9bc`. **Fase 2A no cerrada:** falta completar las pruebas reales de autenticación y aislamiento contra el proyecto remoto. El cierre de Fase 1 no se modifica.

## Alcance implementado

- `@supabase/supabase-js` 2.120.0 y `@supabase/ssr` 0.12.7, compatibles con Next.js 16.4.6 y Node.js 22.19.0, fijados en lockfile.
- Clientes separados navegador/servidor. Servidor por petición, cookies Next.js, renovación mediante Proxy/getClaims, verificación getUser antes de datos privados y fetch no-store. No claves privilegiadas.
- Registro, confirmación por token hash o intercambio PKCE, acceso, recuperación, actualización de contraseña, cierre de sesión local y cuenta protegida. Contraseñas de alta/cambio de 12–128 caracteres, confirmación, validación servidor, indicadores de carga y bloqueo de doble envío.
- Mensajes de error sin tokens ni errores crudos del servicio; errores de configuración, correo sin confirmar, credenciales incorrectas y límites de envío. Lista permitida de destinos internos y respuestas privadas/no-store.
- Perfil con ID propio, nombre y fechas, recuperable tras alta, sin roles editables ni correo duplicado. Sin trigger sobre auth.users.
- La cuenta real está en `/cuenta`; los perfiles/solicitudes demo siguen en localStorage y no autorizan ni se importan. El borrado de datos demo no elimina cuentas reales. El cierre real oculta el contenido privado antes de completar la salida; notifica otras pestañas con un mensaje sin tokens y vuelve a comprobar identidad al reactivar la página.
- Migración SQL versionada, documentación de configuración remota y script opcional de comprobación con dos JWT normales por stdin local.

## Migraciones: preparada frente a aplicada

Archivo exacto: `supabase/migrations/202612050001_private_profiles.sql`.

**Aplicada para pruebas:** una base PostgreSQL local en memoria (PGlite 0.6.1), recreada y destruida por `tests/profiles-sql.test.ts`. El entorno mínimo de prueba crea auth.users, auth.uid y roles anon/authenticated para ejecutar el SQL real y comprobarlo bajo SET ROLE authenticated/anon.

**No aplicada:** el proyecto remoto de Supabase. No hay acceso administrativo autorizado disponible en el entorno; la URL y clave publicable no administran el esquema. No se usaron contraseñas de base de datos, claves secretas, service_role ni credenciales de administración.

El SQL crea solo profiles, políticas y protección de identidad/fechas. Cada usuario normal tiene SELECT propio, INSERT(id,name) propio y UPDATE(name) propio. No puede consultar/modificar perfiles ajenos, insertar otra identidad, editar ID/fechas ni borrar perfiles. anon no tiene SELECT. La función de actualización no es SECURITY DEFINER. No se crean empresas, productos, solicitudes comerciales, pagos ni archivos.

## Resultados ejecutados

| Comprobación | Resultado real |
| --- | --- |
| `npm.cmd run build` | Pasó; catálogo estático, auth/cuenta dinámicos y Proxy detectado |
| `npm.cmd run typecheck` | Pasó |
| `npm.cmd run lint` | Pasó sin errores ni advertencias |
| `npm.cmd test` | 18/18: 14 regresiones previas, 3 pruebas de identidad/configuración y 1 prueba SQL con múltiples aserciones de RLS/privilegios |
| `npm.cmd run test:e2e -- --workers=2` | 26/26: 13 escenarios distintos × dos tamaños (1 280 × 720 y 390 × 844) |
| `node --check scripts/verify-profile-isolation.mjs` | Pasó; no equivale a ejecutar la comprobación con sesiones reales |
| `git diff --check` | Pasó; advertencias habituales LF/CRLF de Git |

La primera ejecución de navegador con seis procesos terminó con 24/26 aprobadas y dos timeouts de 30 segundos en el recorrido completo de Fase 1. Se repitió toda la suite con dos procesos y el build terminado, sin aumentar límites ni omitir aserciones: 26/26 aprobadas. Las pruebas se ejecutaron fuera del sandbox por las limitaciones conocidas de tsx/Chromium en Windows. No se cambiaron ni desactivaron las regresiones de Fase 1.

Los 10 escenarios de Fase 1 siguen pasando en dos tamaños (20 ejecuciones). Los tres escenarios nuevos (seis ejecuciones) son:

1. Acceso a `/cuenta` sin sesión incluso con un perfil demo que afirma ser administrador; no se entrega cuenta real, se redirige a acceso. Actualizar contraseña sin sesión falla cerrado.
2. Callbacks sin credenciales, tipo no admitido y token hash inválido: destino local de error, sin redirecciones externas y con cabeceras no-store. La prueba con token inválido contacta el Auth configurado; no envía correo. No demuestra todavía un enlace real vencido o consumido.
3. Etiquetas y validación nativa de formularios de registro/recuperación, móvil sin desbordamiento, navegación desde «Cuenta real». Se prueban entradas inválidas sin realizar envíos válidos a correos de ejemplo.

## Qué es local, simulado o remoto

**Pruebas locales de funciones:** validación de correo, nombre, contraseñas, metadatos inválidos, rechazo de configuración ausente/privilegiada y destinos de retorno. No se simulan usuarios autorizados en el navegador para hacer pasar una cuenta real.

**PostgreSQL local real:** ejecuta la migración y las políticas con dos identidades mediante roles normales. El esquema Auth mínimo es un arnés de prueba, no Supabase Auth real. Las escrituras se hacen bajo el rol normal, sin saltarse RLS; la preparación del esquema se hace como propietario local. Comprueba consultas/actualizaciones propias y ajenas, INSERT de otra identidad, campos reservados, visitante y creación idempotente. No valida PostgREST, SMTP ni emisión/renovación real de sesiones.

**Lecturas contra Supabase remoto con clave publicable:**

- `/auth/v1/settings`: HTTP 200, email habilitado, confirmación requerida (`mailer_autoconfirm=false`), registro habilitado.
- `/rest/v1/profiles?select=id&limit=1` sin sesión: HTTP 404, código `PGRST205`. La tabla no está disponible en la API remota. Esto **no demuestra aislamiento RLS remoto**, porque la migración aún no está aplicada.

No se alteraron configuración ni datos remotos. No se desactivó la confirmación. No se enviaron correos a direcciones inventadas ni a terceros. El usuario facilitó una dirección controlada; está pendiente completar la configuración remota y disponer de una segunda dirección autorizada. No se guardó la dirección del usuario en código ni documentación.

## Pendientes manuales en orden

1. Verificar el proyecto de desarrollo en el panel y ejecutar únicamente `supabase/migrations/202612050001_private_profiles.sql` en SQL Editor. Si profiles ya existe, revisar antes de proceder; no borrar ni reemplazar datos.
2. Mantener confirmación de correo y aplicar Site URL, Redirect URLs y plantillas exactas de [CONFIGURACION-SUPABASE-2A.md](CONFIGURACION-SUPABASE-2A.md). Si el envío predeterminado restringe destinatarios, resolver SMTP/límites desde el panel. No se ha observado aún un fallo SMTP porque no se ha enviado un registro real.
3. Iniciar `npm.cmd run dev` en localhost:3000. Con el correo propio autorizado, completar registro y confirmación; comprobar carga/edición/recarga de cuenta, cierre real y acceso posterior denegado. Comprobar que borrar la demo no elimina la cuenta real.
4. Probar recuperación, actualización y acceso con nueva contraseña; enlaces reales vencidos/consumidos y renovación de sesión al expirar. Revisar salida y cambio de usuario entre pestañas.
5. Crear una segunda cuenta con otro correo controlado y contexto separado. Verificar API con sesiones normales: cada uno lee/edita solo su perfil. El script `scripts/verify-profile-isolation.mjs` está preparado pero **no ejecutado con JWT reales**; instrucciones de entrada local en el documento de configuración. Nunca usar claves privilegiadas para demostrar RLS.
6. Revisión independiente de SSR/cookies, callbacks, caché, SQL/grants, creación diferida y resultados reales antes de cerrar 2A. No hacer push ni publicar como parte de estas tareas.

## Limitaciones y puntos de revisión

Faltan las pruebas reales de correo, perfiles remotos y dos sesiones. La cobertura local no autoriza declarar completa la integración remota. Pendientes Firefox, Safari, dispositivos físicos y lectores de pantalla. No se hizo auditoría completa de accesibilidad, carga, límites de correo, mecanismos antibot ni configuración de producción. El origen predeterminado es localhost:3000; producción requerirá definir el dominio HTTPS y actualizar el panel sin comodines amplios.

Revisar especialmente que los clientes servidor se creen por petición, que la renovación reenvíe cookies nuevas al render sin copiar cabeceras de petición antiguas, que los datos privados no se cacheen, que ninguna acción acepte un ID de perfil del formulario y que el verificador PKCE no se confunda con el flujo token hash entre navegadores. El canal del navegador solo oculta contenido al cerrar, nunca otorga autorización.

No se hizo commit, push ni publicación. `.env.local` permanece ignorado y no versionado; `.env.example` contiene solo ejemplos. No se imprimieron valores de entorno.
