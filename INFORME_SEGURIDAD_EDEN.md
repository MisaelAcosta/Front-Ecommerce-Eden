# Informe de parches de seguridad — Eden
Fecha: 7 de diciembre de 2026

## Estado: pendiente de finalizar antes de desplegar

El código del frontend fue modificado directamente. Las correcciones del backend se prepararon en una copia de trabajo y en `security-patches/backend-security.patch`; **NO están aplicadas a C:\Users\Misael\Desktop\bakend-eden** porque esa carpeta no es editable desde esta sesión.

Se establecieron versiones objetivo en los manifiestos, pero **NO se instalaron**: npm no tiene acceso de red en este entorno. Los archivos `pnpm-lock.yaml` y `package-lock.json` siguen correspondiendo a las dependencias anteriores y deben regenerarse mediante el gestor de paquetes. No se han inventado integridades ni editado manualmente las dependencias transitivas.

No hacer push a una rama que despliegue automáticamente hasta aplicar el backend, instalar dependencias, configurar los nuevos secretos y pasar las pruebas de integración. Los cambios se pueden conservar en una rama de trabajo sin despliegue.

No se modificaron bases de datos, cuentas de Google/Seenode ni credenciales de producción; no se enviaron correos ni cobros reales. No se realizó commit ni push.

## Correcciones implementadas en el frontend

| Problema | Corrección | Archivos principales |
|---|---|---|
| Cambio de estado de pedido sin autenticación | La ruta antigua devuelve 410 y no escribe en Strapi. Solo la confirmación verificada del servidor cambia un pedido a PAID. | app/api/orders/set-status/route.ts |
| Asociación arbitraria de Flow | La ruta antigua devuelve 410. La creación del pago guarda el token y URL obtenidos directamente de Flow. Se eliminó la llamada antigua del carrito. | app/api/orders/attach-flow/route.ts; app/api/flow/create/route.ts; summary/index.tsx |
| Precios, totales y envío controlados por el navegador | Se consultan variantes publicadas, activas y con stock; se calcula precio, subtotal y envío en servidor. Se validan cantidades enteras, límite de líneas y total. Los valores monetarios del navegador no se utilizan como autoridad. | app/api/orders/create/route.ts |
| Cotización de impresión alterable | El servidor firma con HMAC el resultado de la cotización, su usuario y vencimiento. En compra se verifica la firma y se recalculan multiplicador y postprocesado. Se rechazan cotizaciones antiguas sin firma. | lib/security.ts; cloudslicer/quote; orders/create; tipos y formulario de cotización |
| Acceso a pedidos ajenos y exposición de flowToken | Cookie HttpOnly/Secure/SameSite=Lax con autorización firmada para un pedido. La consulta valida la autorización y solo devuelve estado, fecha y referencia, sin token de Flow ni datos del cliente. | lib/checkout.ts; orders/get-status; flow/status |
| Pagos de monto equivocado | Se exige coincidencia de pedido, token, monto, moneda CLP y estado numérico 2. El backend vuelve a consultar Flow independientemente. No se interpreta texto como “unpaid” por contener “paid”. | flow/confirm; lib/checkout.ts |
| Retorno POST de Flow | Endpoint de retorno que redirige con 303 a la página GET, antes de leer la cookie SameSite=Lax. No confía en el estado enviado por el navegador. | app/api/flow/return/route.ts |
| Edición de perfiles ajenos | El frontend utiliza el nuevo controlador de perfil propio del backend; el ID del cuerpo ya no selecciona la cuenta a editar. | app/api/profile/route.ts |
| Logs con JWT y datos personales | Se quitaron respuestas de autenticación, payloads de pedidos y perfiles de los logs. Las API devuelven errores genéricos. | componentes de autenticación; app/api; lib/auth.ts |
| Suscripción automatizada | Validación de correo y longitud, cuerpo limitado, origen verificado, limitación de solicitudes y respuesta igual para duplicados. | app/api/subscriptions/route.ts |
| Abuso de cotizaciones | Se exige sesión en servidor, se limitan solicitudes y se validan identificadores. Antes la restricción dependía de la interfaz. | app/api/cloudslicer |
| Solicitudes entre sitios y cuerpos grandes | Verificación de origen en mutaciones propias, lectura JSON con límite real de bytes y validación de identificadores. | lib/security.ts |
| Secretos importables desde componentes cliente | Módulos privados marcados server-only. El cliente interno añade un secreto de canal adicional; no confía en headers de autorización sobrescritos por el llamador. | lib/strapi-admin.ts; lib/strapi.ts; lib/auth.ts |
| Encabezados de protección | nosniff, DENY, política de referencias y permisos, CSP limitada a frame-ancestors/object-src/base-uri y HSTS en producción. No se afirma que sea una CSP completa contra XSS. | next.config.ts |
| Autenticación | Límites sobre acciones, contraseñas nuevas de al menos 12 caracteres y máximo 72 bytes; cookie de cliente de una hora. | components/data/actions |

El callback Google existente quedó cerrado temporalmente: no tenía una vinculación explícita del inicio de login con el callback mediante estado. No se implementó un nuevo flujo OAuth completo y no debe presentarse como funcional.

La autorización de invitado se guarda para el último checkout del navegador, por 24 horas. Esto limita la consulta simultánea de compras en varias pestañas; los pedidos antiguos no adquieren automáticamente una autorización nueva.

## Correcciones preparadas para el backend

| Problema | Corrección |
|---|---|
| Strapi vulnerable y proveedores desalineados | Todos los paquetes @strapi/* del manifiesto fijados a 5.65.0. Gates de prebuild/prestart impiden utilizar una versión instalada anterior al objetivo. Instalación y lock pendientes. |
| API privadas accesibles por permisos mal configurados | Middleware permite a visitantes únicamente catálogo de lectura, rutas de autenticación seleccionadas, users/me y perfil propio. Pedidos, clientes, suscripciones, bodega y demás rutas privadas necesitan el secreto interno adicional; la autenticación normal de Strapi sigue siendo obligatoria. |
| Consultas sobre datos administrativos | Bloqueo adicional de consultas con where, lookup y referencias a campos administrativos privados, además de requerir actualizar Strapi. No sustituye el parche oficial. |
| Cambio de perfil por ID | Controlador /api/account/profile obtiene el ID de ctx.state.user. Lista explícita de campos; rechaza password, role, userId y otros no autorizados. |
| Acceso indirecto desde catálogo | Relación variant.order_items marcada privada para no publicar pedidos mediante populate. users/me no permite populate. |
| Funciones administrativas propias | Requieren administrador autenticado y rol strapi-super-admin. Antes bastaba cualquier administrador. |
| Buzón y envío arbitrario | Buzón deshabilitado; se retiró la implementación de programación con setTimeout y envío arbitrario. Se bloquean endpoints del plugin email y edición de plantillas por API administrativa durante la recuperación. Las confirmaciones normales y avisos de ventas usan el servicio interno. |
| Edición remota de esquemas | Rutas de Content-Type Builder bloqueadas durante la recuperación. |
| Autenticación y abuso de correo | Límites compartidos en rutas de autenticación y correo; registro acepta solamente username, email y password. Contraseñas nuevas con mínimo 12 caracteres y máximo 72 bytes. JWT de clientes con vencimiento de una hora. |
| Confirmación de pago | Nueva acción confirmPayment consulta Flow, verifica monto/moneda/token/referencia/estado y bloquea las filas del pedido en una transacción antes de confirmar. Repetir una confirmación no vuelve a cambiar paidAt. |
| Inyección HTML en aviso de venta | El contenido dinámico se escapa antes de incluirlo en el HTML. No se interpreta como plantilla ejecutable. |
| Correos duplicados concurrentes | El envío del mismo pedido se serializa mediante transacción/bloqueo y saleEmailSentAt. No equivale a garantía “exactly once”: una caída después de aceptar SMTP y antes del commit todavía podría causar un duplicado. |
| TLS y CORS | Verificación de certificado PostgreSQL activada por defecto. SMTP exige TLS y prohíbe acceso a archivos/URLs de Nodemailer. CORS limitado al origen configurado. |
| Configuración incompleta | Inicio de producción falla si faltan secretos mínimos y configuración del limitador. |

El middleware se registra después del parser de cuerpo. Las API personalizadas siguen bajo la autenticación de Strapi. No elimina automáticamente los permisos almacenados en la base: también deben revisarse y reducirse.

## Versiones

| Componente | Instalado al revisar | Objetivo en package.json | Estado real |
|---|---|---|---|
| Strapi y paquetes @strapi/* | Core 5.23.4, proveedores con otras versiones | 5.65.0 | Manifiesto preparado; instalación pendiente |
| Next.js y eslint-config-next | Next 15.5.9 | 15.5.29 | Manifiesto modificado; instalación pendiente |

No se completó una auditoría de dependencias transitivas porque no se pudo consultar npm. La actualización del manifiesto no demuestra que el servidor desplegado tenga una versión corregida.

## Variables y configuración necesarias

Nunca colocar estos secretos bajo NEXT_PUBLIC_ ni incluirlos en Git.

| Variable | Dónde | Uso |
|---|---|---|
| EDEN_INTERNAL_SECRET | Frontend y backend, mismo valor aleatorio de al menos 32 caracteres | Canal adicional para las API privadas. Distinto de API tokens y claves JWT. |
| CHECKOUT_SIGNING_SECRET | Solo frontend, aleatorio de al menos 32 caracteres | Firma de autorización de checkout y cotizaciones. |
| RATE_LIMIT_REDIS_REST_URL | Ambos | URL HTTPS de un servicio Redis REST compatible con comando EVAL y respuesta JSON {result:number}. |
| RATE_LIMIT_REDIS_REST_TOKEN | Ambos | Credencial del limitador compartido. |
| TRUSTED_CLIENT_IP_HEADER | Ambos, opcional | Solo configurar un header que el proxy sustituya, sin conservar entrada del cliente. Si no se configura, se usa un cupo compartido conservador. |
| SITE_URL | Frontend | Origen HTTPS exacto, sin slash final; utilizado para origen y URLs de Flow. |
| STRAPI_URL | Frontend | Dirección del backend, preferiblemente privada cuando la arquitectura lo permita. |
| STRAPI_API_TOKEN | Frontend | Token nuevo con permisos mínimos para las operaciones internas necesarias. |
| FRONTEND_URL | Backend | Origen permitido por CORS; puede ser lista separada por comas. |
| FLOW_API_BASE, FLOW_API_KEY, FLOW_SECRET_KEY | Ambos | El backend ahora verifica Flow por su cuenta. Bases admitidas: https://www.flow.cl/api, https://sandbox.flow.cl/api y https://api.flow.cl. |
| ADMIN_JWT_SECRET, JWT_SECRET | Backend | Renovar durante la recuperación; mínimo 32 caracteres exigido en producción. |

El limitador falla cerrado en producción si falta Redis o falla su servicio: devuelve 503; no pasa silenciosamente a memoria local. La memoria local se utiliza solo fuera de producción. Sin header de IP confiable, los cupos compartidos pueden limitar a clientes legítimos; configurar correctamente el proxy antes de abrir el sitio.

Permisos mínimos a revisar para el API token interno: lectura de variantes; operaciones necesarias de pedidos, order-items y order-imprimes; lectura/creación de suscripciones; acción order.confirmPayment. No conceder administración de usuarios, roles, plantillas o esquemas. La acción account.profile utiliza el permiso de cliente users-permissions.user.me y verifica la sesión en su controlador.

PostgreSQL debe presentar una cadena de confianza válida. Si utiliza CA privada, configurarla correctamente antes de activar producción; no resolver errores TLS desactivando la verificación.

## Pruebas ejecutadas

- Frontend: TypeScript sin emisión — aprobado con dependencias locales anteriores.
- Copia de backend: TypeScript sin emisión — aprobado contra los tipos de dependencias instaladas en el backend original; esto no verifica compatibilidad con Strapi 5.65.0.
- 12 pruebas de regresión — aprobadas, sin conectarse a producción.
- git diff --check — aprobado tras limpiar espacios.
- git apply --check --ignore-space-change sobre la carpeta original del backend — aprobado; solo comprobación, no aplicación.
- Build completo Next — no completado: EPERM al resolver C:\Users\Misael.
- ESLint estándar — no completado por el mismo EPERM.
- Instalación/actualización y npm audit — bloqueados por EACCES de acceso a registry.npmjs.org.
- No se probó un pago real/sandbox, envío SMTP, migración sobre PostgreSQL ni el panel administrativo contra la nueva versión.

Las pruebas cubren firmas alteradas/vencidas, origen extranjero, cuerpos grandes, límites y fallo cerrado, rutas de pago retiradas, monto/moneda/token/pedido incorrectos, acceso a pedido ajeno, precios manipulados y cantidades inválidas, rutas privadas del backend, edición de otra cuenta, confirmación de pago repetida y escape HTML/idempotencia básica del correo.

## Aplicar el backend y finalizar

Ejecutar desde una terminal con permisos sobre las carpetas originales. El parche no incluye .env, node_modules, datos ni base de datos.

```powershell
git -C C:\Users\Misael\Desktop\bakend-eden apply --check --ignore-space-change C:\Users\Misael\Desktop\Ecommerce-Eden\front-eden\security-patches\backend-security.patch
git -C C:\Users\Misael\Desktop\bakend-eden apply --ignore-space-change C:\Users\Misael\Desktop\Ecommerce-Eden\front-eden\security-patches\backend-security.patch
```

Si el check falla porque se hicieron cambios posteriores, no forzar ni sobrescribir: revisar los conflictos.

En frontend, con acceso a npm y pnpm 10.33.4:

```powershell
pnpm install
pnpm audit --prod
pnpm exec tsc --noEmit
pnpm lint
pnpm build
```

En backend, después de aplicar el parche:

```powershell
npm install
npm audit --omit=dev
npx tsc --noEmit
npm run build
```

Regenerar y revisar ambos lockfiles. Resolver cualquier vulnerabilidad relevante que aparezca en audit; no usar audit fix --force sin revisar cambios.

Para ejecutar las pruebas desde el frontend contra el backend ya parcheado:

```powershell
$env:EDEN_BACKEND_PATH = 'C:\Users\Misael\Desktop\bakend-eden'
npm run test:security
```

En este entorno restringido las comprobaciones Node usaron --preserve-symlinks --preserve-symlinks-main; en una terminal normal no deberían ser necesarios.

Antes del push de despliegue:

1. Preservar logs y respaldo de PostgreSQL. Probar primero con una copia aislada; Strapi puede realizar migraciones al iniciar.
2. Aplicar el parche original, instalar versiones objetivo y regenerar lockfiles.
3. Configurar nuevos secretos, Redis REST, permisos mínimos y variables Flow del backend.
4. Revisar administradores/roles/tokens/campañas/plantillas/webhooks existentes. El código no elimina datos o cuentas creados durante la intrusión.
5. Revocar credencial SMTP de Gmail y renovar las credenciales comprometidas o potencialmente expuestas: administrador, JWT, API tokens y claves de servicios. Revisar sesiones de Google y Seenode. Rotar claves de cifrado solo con un plan para los datos que cifran.
6. Detener las instancias antiguas para descartar temporizadores de campañas en memoria.
7. Probar registro/confirmación/login/recuperación/perfil, catálogo, compra invitado y cliente, cotización de impresión y Flow sandbox. Confirmar que la cookie de checkout sobrevive al retorno y que un callback repetido no duplica el aviso.
8. Verificar que usuarios sin sesión no pueden leer/modificar pedidos ni enviar correo y que una cuenta cliente no puede editar otra.
9. Revisar el diff y desplegar frontend y backend de forma coordinada. No publicar solo uno: comparten nuevas rutas y secretos.

Las campañas, el callback Google y la edición de esquemas por HTTP quedan restringidos deliberadamente. Recuperar estas funciones requiere un diseño y pruebas adicionales; no están “reparadas y habilitadas”.

## Límites de la conclusión

Estos parches cierran o contienen las rutas identificadas en la revisión; no garantizan ausencia absoluta de vulnerabilidades ni prueban que un atacante haya sido expulsado. La entrada histórica sigue sin confirmarse mediante logs. No debe afirmarse que todo está finalizado mientras el backend original y las dependencias desplegadas sigan sin actualizar.

## Fuentes oficiales consultadas

- https://github.com/strapi/strapi/security/advisories/GHSA-rjg2-95x7-8qmx
- https://github.com/strapi/strapi/releases/tag/v5.65.0
- https://nextjs.org/blog/november-2026-security-release
- https://developers.flow.cl/docs/tutorial-basics/status
- https://developers.flow.cl/en/docs/tutorial-basics/order-finished
