# Configuración manual de Supabase · Fase 2A

Preparado el 5 de diciembre de 2026. No se aplicó SQL al proyecto remoto desde Codex. Solo hay URL y clave publicable; no sirven para administrar el esquema. No compartir contraseñas, tokens de sesión ni claves privilegiadas en el chat.

## 1. Verificar destino y aplicar la migración

Abrir el proyecto de desarrollo AZAVIPACK en el panel de Supabase. Comparar su referencia con la Project URL de `.env.local`, sin copiar claves a documentos. En **SQL Editor**, abrir una consulta y ejecutar el contenido completo de:

`supabase/migrations/202612050001_private_profiles.sql`

Ruta local: `C:\azavi-marketplace\supabase\migrations\202612050001_private_profiles.sql`.

La migración es transaccional, crea solo `public.profiles`, sus políticas y un trigger de actualización de fechas/identidad. No elimina tablas ni importa datos demo. Si ya existe `public.profiles` o una función homónima, detenerse y revisar el esquema: no borrar datos ni ejecutar la migración repetidamente. El error de objeto existente revierte la transacción.

La creación del perfil es diferida: tras verificar identidad y correo, `/cuenta` inserta el perfil ausente con el ID verificado. La operación es recuperable e idempotente (`ON CONFLICT DO NOTHING`). No existe trigger sobre `auth.users`; el registro no depende de metadatos de nombre válidos ni del alta del perfil.

## 2. Confirmación de correo

En **Authentication → Sign In / Providers → Email**, mantener **Confirm email** activado. No desactivarlo para probar. La comprobación remota de solo lectura inicial devolvió `mailer_autoconfirm=false`, email habilitado y registro habilitado.

Si el proyecto usa el envío de correo predeterminado, comprobar los destinatarios permitidos y los límites del proveedor. Para probar con usuarios reales puede ser necesario configurar SMTP propio desde el panel. No poner credenciales SMTP en este repositorio ni en el chat. Un error de límite no es una prueba satisfactoria del flujo de correo.

## 3. Site URL y Redirect URLs locales exactas

En **Authentication → URL Configuration**:

**Site URL:** `http://localhost:3000`

**Redirect URLs:**

```text
http://localhost:3000/auth/confirm
http://localhost:3000/auth/callback?next=%2Fcuenta
http://localhost:3000/auth/callback?next=%2Fauth%2Factualizar-clave
```

Usar `localhost`, no `127.0.0.1`, para los flujos manuales de correo: son orígenes distintos. Las pruebas automáticas sin sesión usan 127.0.0.1 y no envían registros válidos. No añadir comodines de producción. Al desplegar en una fase futura, reemplazar el origen por el dominio HTTPS real en la aplicación y en la configuración de Auth; este trabajo no publica la aplicación.

La aplicación usa `NEXT_PUBLIC_SITE_URL` si está definido, o `http://localhost:3000` por defecto. `.env.example` contiene solo un ejemplo local. No se modificó `.env.local` para añadir variables ni se imprimieron sus valores.

## 4. Plantillas de correo recomendadas

En **Authentication → Email Templates → Confirm signup**, conservar el asunto que corresponda y usar este enlace en el cuerpo:

```html
<h2>Confirma tu cuenta de AZAVIPACK</h2>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=email&amp;next=/cuenta">Confirmar mi correo</a></p>
```

En **Reset password**:

```html
<h2>Actualiza tu contraseña de AZAVIPACK</h2>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=recovery">Actualizar contraseña</a></p>
<p>Si no lo solicitaste, ignora este correo.</p>
```

Estos enlaces intercambian el token hash en servidor y funcionan sin trasladar el verificador PKCE entre navegadores. Un enlace válido se consume una vez; uno inválido, vencido o usado lleva a `/auth/error`. Los parámetros de autenticación no se conservan en el destino y la respuesta usa `no-referrer` y `no-store`.

También existe `/auth/callback` para el flujo de código PKCE de la plantilla predeterminada (`{{ .ConfirmationURL }}`). Ese flujo debe completarse en el mismo navegador que inició el registro/recuperación y conserva el verificador en cookies. Con las plantillas recomendadas se usa `/auth/confirm`. Los destinos de retorno están limitados a `/cuenta` y `/auth/actualizar-clave`; no se aceptan URLs externas.

## 5. Iniciar y probar con correos controlados

```powershell
npm.cmd run dev
```

1. Abrir `http://localhost:3000/auth/registro`, usar un correo propio y una contraseña de 12–128 caracteres elegida localmente. No compartirla en el chat.
2. Abrir el correo de confirmación; comprobar que llega a `/cuenta`. La creación inicial del perfil debe funcionar y recargar conserva la identidad.
3. Editar el nombre; recargar y comprobar el resultado.
4. Cerrar sesión real; verificar retirada de datos privados y rechazo de `/cuenta`, incluso si existen perfiles demo en localStorage.
5. Iniciar sesión de nuevo. Probar `/auth/recuperar`, abrir el enlace y actualizar la contraseña. Probar un enlace ya consumido y uno vencido.
6. Repetir con otro correo propio en un contexto de navegador separado. Revisar el aislamiento con sesiones normales, nunca con claves de administración.

## 6. Comprobación directa de API con dos sesiones normales

`scripts/verify-profile-isolation.mjs` es una prueba remota opcional y explícita. Carga la URL/clave publicable del entorno y recibe por **stdin local**, no argumentos ni archivos versionados, un JSON con `accessTokenA` y `accessTokenB` de dos usuarios confirmados distintos que ya hayan accedido a `/cuenta`.

```powershell
node scripts/verify-profile-isolation.mjs
```

Proporcionar el JSON únicamente por entrada estándar local y finalizar la entrada (en terminal Windows, Ctrl+Z y Enter). Los tokens son sensibles: no pegarlos en el chat, capturas o historial de comandos. El script no los imprime ni persiste. No pasar claves `sb_secret_` o `service_role`.

Verifica con cada JWT normal: lectura y actualización del nombre propio (guarda el mismo nombre, avanzando `updated_at`), imposibilidad de leer/modificar el perfil ajeno, rechazo de inserción con otra identidad y rechazo de editar `updated_at`. Verifica además que `anon` no puede leer perfiles. No elimina usuarios ni perfiles. El script no sustituye las pruebas de correo, renovación o navegador y todavía no fue ejecutado contra dos sesiones reales.

## Referencias oficiales consultadas

- [Clientes SSR y Proxy para Next.js](https://supabase.com/docs/guides/auth/server-side/nextjs)
- [Datos de usuario y RLS](https://supabase.com/docs/guides/auth/managing-user-data)
- [Correo y contraseña](https://supabase.com/docs/guides/auth/passwords)
- [Plantillas de correo](https://supabase.com/docs/guides/auth/auth-email-templates)
