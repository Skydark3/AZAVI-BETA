# Validación de Fase 1

Fecha: 1 de diciembre de 2026. Entorno: Windows, Node.js 22.19.0. Next.js 16.4.6, React 19.3.1, TypeScript 6.0.3. Versiones reproducibles en package-lock.json. Revisar junto a ESTADO-ACTUAL.md, ARQUITECTURA.md y ROADMAP.md.

## Cierre aprobado · 2 de diciembre de 2026

Fase 1 cerrada como migración del prototipo, tras aprobación de la revisión independiente. En la segunda revisión se ejecutaron directamente build, tipos y lint (aprobados), 14 pruebas de lógica (14/14) y 10 escenarios distintos de navegador en dos tamaños (20/20 ejecuciones en Chromium).

Los tres hallazgos originales fueron corregidos y reproducidos independientemente: carrito malformado sin pérdida de perfil, favoritos ni registros válidos; eliminación efectiva y fallos parciales sin reintroducción por efectos; foco, nombre accesible, Tab/Shift+Tab y retorno al activador o buscador en diálogos. También se verificó la ausencia de escrituras vacías tras una lectura fallida y la recarga después de eliminar datos con las escrituras nuevamente habilitadas.

La revisión no encontró nuevos fallos reproducibles en estos tres puntos. Quedan pendientes Firefox, Safari, dispositivos físicos y lectores de pantalla. Este cierre no es una auditoría completa de accesibilidad ni una habilitación comercial: todo sigue siendo una demostración local. No se implementó Supabase, autenticación real, pagos ni pedidos reales. La documentación de cierre acompaña el punto de recuperación local en Git; no incluye push ni publicación. Los resultados siguientes proceden de las comprobaciones y revisiones ya realizadas; el cierre documental no los presenta como una nueva ejecución de pruebas.

## Comandos y resultados

| Comprobación | Resultado |
| --- | --- |
| `npm.cmd run check` antes de migrar | Pasó: sintaxis del prototipo y sus scripts |
| `npm.cmd run build` antes de migrar | Pasó: copia estática original |
| `npm.cmd run build` después de migrar | Pasó: compilación de producción y prerender de App Router |
| `npm.cmd run typecheck` | Pasó, sin errores |
| `npm.cmd run lint` | Pasó, sin errores ni advertencias |
| `npm.cmd test` | Pasó: 14 pruebas de lógica (7 originales y 7 regresiones) |
| `npm.cmd run test:e2e` | Pasó: 20 ejecuciones, 10 escenarios distintos × 2 tamaños, Chromium |
| `git diff --check` | Pasó, sin errores de espacios; Git avisa normalización LF/CRLF |

PowerShell bloquea `npm.ps1`; se usó `npm.cmd` sin cambiar políticas. La red del sandbox rechazó la descarga inicial; se instalaron las dependencias con la ejecución ampliada autorizada. tsx encontró `uv_os_get_passwd ENOMEM` en el sandbox de Windows; las siete pruebas se ejecutaron correctamente fuera de ese sandbox. No confundir los intentos fallidos iniciales con los resultados finales anteriores.

La ejecución posterior a las correcciones volvió a comprobar build, tipos y lint sin errores. Las 14 pruebas de lógica y las 20 ejecuciones de navegador pasaron fuera del sandbox con las dependencias ya instaladas. La primera pasada de las nuevas regresiones detectó que Tab podía llevar el foco fuera del diálogo al completar el ciclo; se corrigió y se repitió toda la suite: 20/20 aprobadas. No se añadieron dependencias.

## Correcciones de la revisión: causa y solución

### 1. Recuperación de almacenamiento inválido

**Causa:** `Number(x.qty)` se ejecutaba antes de comprobar el tipo. Un objeto como `{"valueOf":null,"toString":null}` podía lanzar una excepción, interrumpir la recuperación global y provocar una escritura posterior del estado vacío sobre datos válidos.

**Corrección:** cantidades de tipo número, finitas, enteras y dentro del rango antes de cualquier cálculo; roles y estados sin coerciones de objetos o arrays. Validación aislada por registro y recuperación independiente por clave. `recoverState` distingue `missing`, `loaded`, `invalid` (JSON no recuperable) y `unreadable` (fallo de lectura). Los registros inválidos se descartan conservando los válidos. No se escribe al montar ni antes de terminar la lectura: solo se persisten claves cambiadas y recuperadas o ausentes. Las claves fallidas quedan protegidas durante la sesión y se muestra un aviso.

**Tratamiento conservador:** una clave con JSON corrupto o lectura fallida no se reemplaza por el valor vacío usado en memoria. Sus modificaciones son solo de sesión hasta recargar y recuperar la clave, o eliminarla explícitamente con éxito. No hay reintentos automáticos ni reparación destructiva. Una forma JSON válida con registros incorrectos se filtra defensivamente; la carga inicial tampoco la reescribe.

### 2. Eliminación efectiva y resultado parcial

**Causa:** la acción solo vaciaba memoria y anunciaba éxito antes de que un efecto intentara `setItem`; un fallo de escritura dejaba datos persistidos que reaparecían al recargar.

**Corrección:** `removeDemoState` intenta `removeItem` para cada una de las cuatro claves, independientemente de errores previos; nunca usa `localStorage.clear()`. Informa claves eliminadas y fallidas. El proveedor de estado limpia solo las eliminadas, conserva en memoria las fallidas y anuncia éxito únicamente si se eliminaron todas. La persistencia se suspende durante la operación, reconoce el estado resultante como ya tratado y protege las claves fallidas para no guardar datos antiguos después del borrado. Las claves ajenas permanecen intactas.

### 3. Foco y nombre del diálogo

**Causa:** cambiar de pantalla reemplazaba el control enfocado sin volver a establecer foco, porque el diálogo ya estaba abierto. El nombre accesible era genérico y no correspondía al título visible.

**Corrección:** `DialogTitle` mantiene un único encabezado con `tabIndex=-1` e identificador compartido con `aria-labelledby`. Al abrir o cambiar `kind`, producto/proveedor o rol, el efecto enfoca ese título. La edición de cantidades y las actualizaciones de estado o pestaña no cambian esa identidad ni activan el efecto de foco. Tab y Shift+Tab se manejan en los extremos para completar el ciclo dentro del diálogo. Escape se conserva. Al cerrar se devuelve foco al activador conectado y visible; si desapareció o no está disponible, al buscador de la cabecera.

## Regresiones y escenarios efectivamente ejecutados

`tests/storage.test.ts` añade siete pruebas: cantidades malformadas y mezcla de registros; aislamiento de excepciones por registro; validación estricta de roles/estados; distinción entre ausencia, JSON corrupto y lectura fallida; escritura independiente por clave; eliminación con escritura bloqueada y claves ajenas; eliminación parcial que continúa con las demás claves. Las siete pruebas anteriores de `tests/logic.test.ts` también pasan.

Los escenarios de navegador son **10 distintos**, cada uno ejecutado en **1 280 × 720** y **390 × 844**: **20 ejecuciones**, no 20 escenarios distintos. Ambos proyectos usan Chromium de escritorio; el segundo cambia el viewport, sin emular un teléfono físico.

| Escenario | Escritorio | 390 px |
| --- | --- | --- |
| Recorrido original: catálogo, estimación, carrito, solicitud, perfil y teclado | Pasó | Pasó |
| Datos inválidos y fallo de escritura conservando estado de sesión | Pasó | Pasó |
| Datos previos, límite de comparación, perfil proveedor y referencia de imagen | Pasó | Pasó |
| Carrito con el ejemplo malformado y entradas válidas, JSON corrupto en otra clave, perfil/favoritos conservados y cero escrituras iniciales | Pasó | Pasó |
| Lectura de carrito bloqueada, otras claves recuperadas y modificación posterior sin sobrescribir el carrito original | Pasó | Pasó |
| Todas las lecturas bloqueadas: ausencia de escrituras vacías incluso tras una interacción | Pasó | Pasó |
| Eliminación con `setItem` bloqueado: cuatro claves eliminadas, ausencia tras recarga y clave ajena intacta | Pasó | Pasó |
| Eliminación parcial: cuatro intentos, aviso de fallo, memoria coherente, sin reescritura del estado anterior y perfil fallido conservado tras recarga | Pasó | Pasó |
| Producto → proveedor, comparación → producto, título/nombre accesible, cantidad sin perder foco, ciclos de Tab/Shift+Tab, Escape y retorno con activador ausente | Pasó | Pasó |
| Carrito → formulario, cuenta → solicitudes → panel, privacidad → confirmación y cambio de rol; pestaña sin robo de foco | Pasó | Pasó |

Las siete regresiones de navegador están en `tests/browser/regressions.spec.ts`. La prueba anterior de escritura bloqueada se ajustó para esperar el aviso después de una modificación real, porque la carga inicial ahora no escribe.

## Cobertura de lógica

`tests/logic.test.ts`: pizza devuelve exactamente los productos 1 y 8; búsqueda sin acentos; estado vacío; filtros combinados, proveedor, favoritos y orden; límites de descuento 499/500/999/1 000; recargos por acabado y excepción del producto 6; redondeo unitario; cantidades fraccionarias, fuera de rango y no finitas; ida y vuelta de las claves originales con carrito, perfil, favoritos y solicitud; JSON corrupto, estructuras incorrectas, productos inexistentes y almacenamiento bloqueado o lleno.

## Cobertura de navegador

`tests/browser/marketplace.spec.ts`, sobre `next start` después del build. Viewports: escritorio 1 280 × 720 y móvil 390 × 844, ambos Chromium de escritorio; no emulación de dispositivo físico.

- Ocho productos; búsqueda pizza → dos; estado vacío y limpieza.
- Favoritos, filtro desde 50 unidades, orden ascendente, comparación y límite de tres.
- Estimado de pizza kraft: 500 unidades × S/ 1.66 = S/ 830.00; cantidad inválida 49; acabado personalizado 100 × S/ 2.25 = S/ 225.00.
- Referencia PNG temporal, carrito, eliminación y persistencia tras recargar.
- Solicitud con datos ficticios, cotización simulada, aceptación demo y persistencia del estado.
- Perfil comprador, perfil proveedor con categoría Otro y tabla de catálogo del panel.
- Filtro desde el detalle de proveedor.
- Recuperación de carrito heredado sin sobrescribirlo al montar; datos corruptos y aviso de almacenamiento deshabilitado conservando la interacción en sesión.
- Apertura por teclado, Tab dentro del diálogo, Escape y restauración de foco al botón que lo abrió.
- Sin desbordamiento horizontal de la página. Sin errores de consola o hidratación durante el recorrido principal en ambos tamaños.

Se guardaron y revisaron visualmente capturas completas en `test-results/` (salida ignorada por Git y regenerada por las pruebas). CSS e imágenes originales sin modificaciones. Se añadió un espacio en títulos con salto de línea para evitar palabras pegadas cuando el CSS móvil oculta el salto.

## Limitaciones de comprobación

No se comprobó Firefox, Safari, dispositivos físicos, lector de pantalla ni toda la navegación exclusivamente por teclado. No hay comparación automática de píxeles con una captura previa del prototipo. Las pruebas comprueban flujos representativos, no cada combinación posible. Las capturas son inspección visual, no una auditoría completa de accesibilidad. No se validaron servicios reales porque no existen en esta fase.

Los diálogos conservan la API nativa de cierre exterior además de Escape y el botón Cerrar. Las regresiones verifican transiciones internas, nombre accesible, ciclos completos de Tab/Shift+Tab y retorno de foco, incluido activador eliminado. El cierre exterior no tiene una prueba automática específica. Queda pendiente validación con lectores de pantalla y otros navegadores; esta cobertura no constituye una auditoría completa de accesibilidad.

La persistencia continúa siendo local y no transaccional entre claves o pestañas. Los fallos simulados en pruebas verifican el manejo de excepciones; no cubren todas las políticas o extensiones de privacidad de navegadores reales. La segunda revisión de las correcciones fue completada y aprobada; el cierre se limita a la migración del prototipo con los límites anteriores.

## Puntos revisados y referencia para futuras revisiones

1. Comparar `legacy/index.html` y `legacy/app.js` con componentes, datos y lógica para confirmar paridad, textos y estilos.
2. Revisar el orden lectura/escritura de StoreProvider, validadores de storage, conservación de claves y manejo de fallos. La excepción de lint de estado en efecto está acotada a sincronizar el almacenamiento externo después del SSR y notificar sus errores.
3. Revisar fórmulas, redondeo, mínimos, acabados, comparación y transiciones demo.
4. Comprobar teclado, foco, formularios y composición servidor/cliente. Revisar otros navegadores y accesibilidad en una siguiente pasada.
5. Confirmar que el panel compartido, las solicitudes sin separar y los estados son simulaciones explícitas; ninguna aceptación crea un pedido real ni registra un pago.
6. Revisar las reglas pendientes: permisos, separación en servidor, versiones/vencimiento, idempotencia, historial y archivos privados.

El cierre documental prepara el commit local de recuperación de la Fase 1. No se hizo push ni publicación. No se añadieron credenciales, Supabase, autenticación real, pagos ni pedidos reales.
