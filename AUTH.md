# Plan de autenticación con JWT

Este documento empezó como el plan de la tarea 04. Explica cómo el proyecto de referencia maneja la autenticación, qué hace este proyecto en el backend y en el frontend, y en qué orden se construye.

La tarea 05 construyó el plan. Lo que cambió al construirlo ya está corregido en este documento: el front no usa el proxy de Vite, y el backend usa `cors()`.

El examen final pide un BackOffice de administración. Por eso el backend tiene ahora un rol de administrador, que el plan original no tenía. La sección 3 lo explica.

Los diagramas son bloques de Mermaid. La vista previa de Markdown de VS Code los dibuja si la extensión de Mermaid está instalada.

## Términos

Estos términos aparecen en todo el documento:

- JWT (JSON Web Token): un texto firmado que el servidor entrega después del login. El cliente lo manda en cada pedido para probar quién es.
- Payload: la parte del JWT que lleva los datos del usuario. Está en base64, así que cualquiera la puede leer. No está cifrada.
- `exp`: el campo del payload que dice cuándo vence el token.
- Middleware: una función de Express que corre antes del controlador. Puede dejar pasar el pedido con `next()` o cortarlo con una respuesta.
- Ruta protegida: una ruta que exige un token válido.
- Dueño: el usuario cuyo `_id` está guardado en el `userId` de una publicación.
- Administrador: un usuario cuyo documento tiene `rol: "admin"`. Un usuario común no tiene el campo `rol`.

## 1. Cómo lo resuelve la referencia

La referencia es `../DWN4AP-2026-2/clase-26`. Es la clase más completa sobre este tema.

### Backend de la referencia

El servicio firma el token, no el controlador. La función `login` de `back/services/user.services.js` hace tres cosas:

1. Busca el usuario por email.
2. Compara la contraseña con `bcrypt.compare`.
3. Firma el token con `jwt.sign({ email, rol }, "Clave super secreta", { expiresIn: "2h" })`.

La función devuelve los datos del usuario y el token en el mismo objeto. El endpoint es `POST /api/login`, en `back/api/routes/user.routes.js`.

El archivo `back/middlewares/auth.validate.js` tiene dos middlewares:

- `validateToken` lee `req.headers.authorization` y lo separa en `["Bearer", token]`. Después verifica el token con `jwt.verify` y guarda el payload en `req.usuario`. Si algo falla, responde 401.
- `validateRol(roles)` es una fábrica. Devuelve un middleware que compara `req.usuario.rol` con la lista de roles. Si el rol no está en la lista, responde 401.

Las rutas encadenan los middlewares antes del controlador:

```js
router.post("/api/juegos", [validateToken, validateRol(["admin", "superadmin"]), validateJuego], gameController.saveGame)
```

La validación con zod también es un middleware. `back/middlewares/juegos.validate.js` corre `schema.parseAsync(req.body)` y reemplaza `req.body` con el resultado. Si zod rechaza el cuerpo, el middleware responde 400 con un arreglo de mensajes.

### Frontend de la referencia

`front/src/context/session.context.jsx` crea un contexto de React con `createContext` y un `SessionProvider`. El provider guarda `{ email, rol, token }` en el estado y en `localStorage`, bajo la clave `usuario`. Expone los hooks `useLogin`, `useLogout`, `useUsuario` y `useRol`. `useRol` lee el rol del token con `jwt-decode`.

`front/src/services/api.service.js` tiene una sola función, `call(uri, method, body)`. La función lee el token de `localStorage` y lo manda en el header `Authorization: Bearer <token>` en cada pedido.

`front/src/components/ProtectedRoute.jsx` recibe un elemento y una lista de roles. El componente decide así:

1. Si hay usuario y el rol está en la lista, muestra el elemento.
2. Si hay usuario pero el rol no está en la lista, redirige a `/`.
3. Si no hay usuario, redirige a `/login`.

## 2. Qué copiamos y qué no

Copiamos la estructura. El servicio firma el token, un middleware lo verifica, las rutas encadenan middlewares, zod valida como middleware, y el front guarda la sesión en un contexto con `localStorage`. Es lo que enseña la cátedra.

No copiamos cuatro cosas:

| Qué hace la referencia | Qué hacemos nosotros |
| --- | --- |
| Escribe la clave `"Clave super secreta"` en el código, en dos archivos | La clave va en `JWT_SECRET`, dentro de `back/.env`. Un secreto en el repositorio deja de ser secreto |
| Escribe la URI de Mongo con usuario y contraseña en `user.services.js` | Ya leemos `DATABASE_URL` del entorno |
| Repite el mismo middleware de zod para cada entidad | Una sola fábrica, `validate(schema)`, sirve para cualquier schema |
| Guarda un rol en cada usuario y lo compara con una lista | Hay un solo rol, `admin`, y es un campo opcional. Las publicaciones y los eventos se controlan por dueño. La sección 3 lo explica |

## 3. Backend

### Qué rutas se protegen

Es un blog. Leer es público. Escribir exige un token. Administrar usuarios exige ser administrador.

| Ruta | Middlewares, en orden |
| --- | --- |
| `GET /api/posts` | Ninguno. Pública |
| `GET /api/posts/:id` | Ninguno. Pública. Una publicación en la papelera responde 404 |
| `GET /api/posts/papelera` | `validarToken`. Lista la papelera del usuario del token |
| `GET /api/posts/papelera/todas` | `validarToken`, `esAdmin`. Lista la papelera de todos los autores, cada post con su autor en `user` |
| `GET /api/users` | `validarToken`, `esAdmin`, `validate(usersQuerySchema, "query")`. Acepta `?estado=activas`, `bajas` o `todas`. Sin `estado`, lista las activas |
| `GET /api/users/:id` | `validarId`. Pública. Devuelve solo la vista pública del usuario. Una cuenta de baja responde 404 |
| `GET /api/users/:id/posts` | Ninguno. Pública |
| `GET /api/users/:id/eventos` | `validarId`. Pública |
| `GET /api/eventos` | `validate(eventosQuerySchema, "query")`. Pública. Acepta `?section=`. Esconde la papelera |
| `GET /api/eventos/papelera` | `validarToken`. La papelera del propio usuario, por el id del token |
| `GET /api/eventos/papelera/todas` | `validarToken`, `esAdmin`. La papelera de todos los autores |
| `GET /api/eventos/:id` | `validarId`. Pública. El autor sale con la vista pública |
| `POST /api/auth/registro` | `validate(registroSchema)` |
| `POST /api/auth/login` | `validate(loginSchema)`. Devuelve el token |
| `GET /api/auth/yo` | `validarToken`. Devuelve el usuario desde la base |
| `POST /api/posts` | `validarToken`, `cuentaActiva`, `validate(postSchema)` |
| `PUT /api/posts/:id` | `validarToken`, `validarId`, `esDuenoOAdmin`, `validate(postUpdateSchema)` |
| `PATCH /api/posts/:id` | `validarToken`, `validarId`, `esDuenoOAdmin`, `validate(papeleraSchema)`. El cuerpo es `{ "eliminado": true }` o `{ "eliminado": false }` |
| `DELETE /api/posts/:id` | `validarToken`, `validarId`, `esDuenoOAdmin` |
| `POST /api/eventos` | `validarToken`, `cuentaActiva`, `validate(eventoSchema)` |
| `PUT /api/eventos/:id` | `validarToken`, `validarId`, `esDuenoOAdmin`, `validate(eventoUpdateSchema)` |
| `PATCH /api/eventos/:id` | `validarToken`, `validarId`, `esDuenoOAdmin`, `validate(papeleraSchema)` |
| `DELETE /api/eventos/:id` | `validarToken`, `validarId`, `esDuenoOAdmin` |
| `PUT /api/users/:id` | `validarToken`, `validarId`, `esMiPerfilOAdmin`, `validate(perfilSchema)`. Edita nombre, foto y descripción |
| `DELETE /api/users/:id` | `validarToken`, `validarId`, `esMiPerfilOAdmin`. Da de baja la cuenta. Responde 404 si el id no existe, y 200 si ya estaba de baja |
| `PATCH /api/users/:id` | `validarToken`, `validarId`, `esAdmin`, `validate(papeleraSchema)`. Con `{ "eliminado": false }` reactiva una cuenta dada de baja. Con `true` responde 400: para eso está `DELETE` |
| `PATCH /api/users/:id/rol` | `validarToken`, `validarId`, `esAdmin`, `noEsMiPerfil`, `validate(rolSchema)`. El cuerpo es `{ "rol": "admin" }` o `{ "rol": "usuario" }` |

`validarId` es `validate(idParamSchema, "params")`. Va antes de `esDuenoOAdmin`, porque `esDuenoOAdmin` busca la publicación por id y un id mal formado haría fallar la búsqueda. Si el id no es válido, responde 400.

### Los middlewares de `auth.middleware.js`

Todos van después de `validarToken`, que deja el payload del token en `req.usuario`.

| Middleware | Deja pasar | Si no, responde |
| --- | --- | --- |
| `validarToken` | Un pedido con un token firmado y sin vencer | 401 "Token invalido o vencido" |
| `cuentaActiva` | Una cuenta que la base todavía tiene activa | 401 "Token invalido o vencido" |
| `esAdmin` | Un token con `rol: "admin"` | 403 "Solo un administrador puede hacer esto" |
| `esDuenoOAdmin` | Al dueño del documento o a un administrador | 404 si el documento no existe, 403 si es ajeno. Cada router pasa los dos mensajes |
| `esMiPerfilOAdmin` | Al usuario cuyo id es el `:id`, o a un administrador | 403 "Solo podes modificar tu propia cuenta" |
| `noEsMiPerfil` | A cualquiera cuyo id no sea el `:id` | 403 "No podes cambiar tu propio rol" |

`esDuenoOAdmin` es una fábrica. Cada router arma el suyo con la función que busca el dueño: `esDuenoOAdmin(postService.getPostOwnerId, mensajes)` en las publicaciones y `esDuenoOAdmin(eventoService.getEventoOwnerId, mensajes)` en los eventos.

`cuentaActiva` es el único middleware que consulta la base. Usa `userService.existeUsuario`. Va solo en `POST /api/posts` y `POST /api/eventos`, para pagar esa consulta nada más donde se crea contenido. Si la base falla, responde 500.

Reactivar una cuenta pide `esAdmin` y no `esMiPerfilOAdmin`: una cuenta dada de baja no puede iniciar sesión, así que nunca podría reactivarse sola, y dejar que lo haga "su" token todavía vivo sería dejar que una baja se deshaga a sí misma durante los 30 minutos que dura el token.

`esMiPerfilOAdmin` guarda el `PUT` y el `DELETE` de `/api/users/:id`: un administrador puede editar el perfil de otra cuenta y darla de baja. Lo que puede escribir lo limita `perfilSchema`, que solo declara nombre, foto y descripción. El email y la contraseña no se pueden cambiar por esa ruta, ni propios ni ajenos, así que el permiso no alcanza para apropiarse de una cuenta. El rol tampoco: tiene su propio endpoint.

La comparación de ids pasa siempre por el helper `mismoId`, que normaliza mayúsculas. Mongo lee un id sin distinguir mayúsculas y el id del token está en minúsculas, así que sin normalizar el mismo id escrito distinto se tomaría por otro.

`noEsMiPerfil` evita que un administrador se quite el rol a sí mismo y deje el sistema sin ninguno.

`POST /api/users` y `POST /api/users/:id/posts` se eliminan. `POST /api/auth/registro` reemplaza al primero. `POST /api/posts` reemplaza al segundo, porque el `userId` sale del token y no de la URL.

### Dueño y administrador

Sin otro control, cualquier usuario registrado puede borrar la publicación de otro usuario. El middleware `esDuenoOAdmin` evita eso. Compara `req.usuario.id` con el `userId` de la publicación. Si no coinciden y el token no tiene `rol: "admin"`, responde 403. Si la publicación no existe, responde 404, también para un administrador.

El nombre lleva `Dueno`, sin ñ, para que el identificador sea ASCII.

### El rol de administrador

El rol es un campo opcional del documento de `users`: `rol: "admin"`. Un usuario común no tiene el campo. La base nunca guarda `rol: "usuario"`, igual que nunca guarda `eliminado: false`.

- `POST /api/auth/login` copia el `rol` del usuario al payload del token. Para un usuario común el token sale sin esa clave y `req.usuario.rol` es `undefined`.
- `PATCH /api/users/:id/rol` con `{ "rol": "admin" }` hace `$set`. Con `{ "rol": "usuario" }` hace `$unset`. Responde 404 si la cuenta no existe o está dada de baja.
- Nadie se registra como administrador. `registroSchema` descarta cualquier clave que no declara, y `authService.registrar` solo guarda `name`, `email`, `password`, `photo` y `description`. `perfilSchema` descarta `rol` de la misma manera en `PUT /api/users/:id`.

El primer administrador se crea con un script, porque `PATCH /api/users/:id/rol` ya pide uno. Desde `back/`:

```
node --env-file=.env scripts/hacer-admin.js alguien@email.com
```

El script termina con error si falta el email o si no hay una cuenta activa con ese email. Si la cuenta ya era administradora, lo dice y termina bien. La persona tiene que iniciar sesión de nuevo para que su token traiga el rol.

### La ventana de 30 minutos

El rol viaja en el token y `esAdmin` no consulta la base. Un token dura lo que dice `JWT_EXPIRES_IN`, que es `30m`. Hasta que ese token vence:

- Un administrador degradado conserva el rol. En ese tiempo puede seguir administrando, y también puede promover a otra cuenta.
- Una cuenta dada de baja conserva lo que su token le permite, salvo crear publicaciones y eventos, que es donde está `cuentaActiva`. Si era administradora, sigue pasando `esAdmin`.

No hay lista de tokens revocados. Acortar `JWT_EXPIRES_IN` acorta la ventana y hace que los usuarios inicien sesión más seguido.

### Qué responde cada middleware

Un pedido a una ruta protegida pasa por la cadena de middlewares. Cada middleware deja pasar el pedido o lo corta con un código de error. Este diagrama usa `PUT /api/posts/:id`, que es la ruta con la cadena más larga.

```mermaid
---
title: Un pedido a PUT /api/posts/:id dentro del backend
---
stateDiagram-v2
  direction LR
  state "validarToken" as token
  state "esDuenoOAdmin" as dueno
  state "validate(postSchema)" as zod
  state "postController.updatePost" as ctrl
  state "401 No autorizado" as e401
  state "403 Prohibido" as e403
  state "404 No encontrado" as e404
  state "400 Datos invalidos" as e400
  state "200 Publicacion actualizada" as ok

  [*] --> token
  token --> e401: falta el header, no dice Bearer, firma invalida o exp vencido
  token --> dueno: jwt.verify acepta y deja el payload en req.usuario
  dueno --> e404: la publicacion no existe
  dueno --> e403: req.usuario.id distinto de post.userId y el token no trae rol admin
  dueno --> zod: el usuario es el dueno o un administrador
  zod --> e400: zod rechaza req.body
  zod --> ctrl: req.body queda reemplazado por el resultado de zod
  ctrl --> ok
  e401 --> [*]
  e403 --> [*]
  e404 --> [*]
  e400 --> [*]
  ok --> [*]

  classDef error fill:#ffecee,stroke:#e72e3b,color:#cd2834
  classDef exito fill:#e8f7ee,stroke:#2e9e5b,color:#1d6b3c
  class e401, e403, e404, e400 error
  class ok exito
```

### Archivos nuevos

```
back/schemas/user.schema.js               zod: registro y login
back/schemas/post.schema.js               zod: la publicacion
back/middlewares/validate.middleware.js   validate(schema), una fabrica para cualquier schema
back/middlewares/auth.middleware.js       validarToken, cuentaActiva, esAdmin, esDuenoOAdmin, esMiPerfilOAdmin y noEsMiPerfil
back/services/auth.service.js             registrar y login, con bcrypt y jwt.sign
back/api/controllers/auth.controller.js
back/api/routes/auth.route.js
```

El router de `auth.route.js` se registra en `back/main.js`, igual que los otros routers de `api/`.

### Cambios en el modelo de usuario

Los usuarios del TP1 tienen `name`, `photo` y `description`. La autenticación agrega tres campos:

- `email`, único.
- `password`, guardado como hash de bcrypt. Nunca se guarda en texto plano.
- `creadoEn`, la fecha del registro.

El rol de administrador agrega un cuarto campo, opcional: `rol`, que solo puede valer `"admin"`.

Los usuarios que ya están en la base no tienen email ni contraseña. No pueden hacer login hasta que se registren otra vez. El `userId` de las publicaciones existentes no cambia.

### Qué lleva el payload

El payload lleva `{ id, email, name }`, más `rol: "admin"` si el usuario es administrador. `esDuenoOAdmin` usa el `id` y el `rol`. El payload no lleva la contraseña ni otro dato privado, porque el navegador puede leerlo.

### Configuración de entorno

Estas dos variables van en `back/.env.example` y en `back/.env`:

| Variable | Ejemplo |
| --- | --- |
| `JWT_SECRET` | Una cadena larga y aleatoria |
| `JWT_EXPIRES_IN` | `30m`. Es corto porque el rol y el estado de la cuenta viajan en el token |

### Dependencias

`bcrypt`, `jsonwebtoken`, `zod` y `cors` están instaladas en `back/`. El front corre en el puerto 5173 y la API en el 3333, así que el navegador pide permiso de CORS. `back/main.js` lo da con `app.use(cors())`, igual que la cátedra. No hay proxy de Vite.

Los servicios nunca devuelven la contraseña. `GET /api/users` y `GET /api/auth/yo` usan la proyección `{ password: 0 }` de Mongo, porque los ve el administrador o el propio usuario.

Las publicaciones y los eventos guardan una copia del autor en `autor: { name, photo }`, para no
ir a buscarlo en cada lectura. Esa copia **no se usa nunca para autorizar**. `esDuenoOAdmin`
compara contra `userId`, que es el único dato que dice de quién es algo. Si se autorizara leyendo
la copia, una copia desactualizada se convertiría en un permiso, y una copia desactualizada es
exactamente lo que la desnormalización acepta a cambio de leer más barato. `autor` tampoco llega
por el cuerpo del pedido: `postSchema` y `eventoSchema` descartan las claves que no declaran, así
que nadie puede firmar contenido con otro nombre.

La vista pública de un usuario es `PROYECCION_PUBLICA`, en `user.service.js`: `name`, `photo`, `description` y `creadoEn`. La usan `GET /api/users/:id` y el autor de `GET /api/posts/:id`, de `GET /api/eventos/:id` y de la papelera global. Es una proyección por inclusión a propósito. Con una proyección por exclusión, como `{ password: 0 }`, cada campo nuevo del documento nace público, y así se filtraron `email` y `rol`. Con inclusión, un campo nuevo queda privado hasta que alguien lo agrega.

## 4. Frontend

### Dónde vive la sesión

La sesión vive en un contexto de React. `front/src/context/session.context.jsx` exporta `SessionProvider`. `front/src/context/session.hooks.js` exporta los hooks `useSesion`, `useLogin` y `useLogout`, y la función `tokenVencido`. Son dos archivos porque el fast refresh de Vite solo funciona si un archivo `.jsx` exporta componentes y nada más.

La sesión es `{ id, email, name, rol, token }`. El `rol` sale del cuerpo de la respuesta del login y es `undefined` en un usuario común. Al arrancar, el estado la lee de `localStorage`, bajo la clave `sesion`, igual que en la referencia.

El token se guarda en `localStorage`, porque la cátedra lo enseña así y la SPA lo necesita después de recargar la página. Esto tiene un riesgo. Un script que alguien inyecte en la página puede leer el token. Una cookie `httpOnly` evita ese riesgo, pero pide más trabajo en el backend. Aceptamos el riesgo a conciencia.

### Cómo viaja el token

La función `call(uri, method, body)` de `front/src/services/api.service.js` hace todos los pedidos a la API. Ningún componente llama a `fetch` directamente. La función hace cuatro cosas:

1. Antepone la URL del backend: `import.meta.env.VITE_API_URL || "http://localhost:3333"`, igual que la cátedra. Usa `||` y no `??`, porque Vite lee una variable vacía como `""`. `VITE_API_URL` no termina en `/api`, porque cada `uri` ya empieza con `/api`.
2. Lee el token de la sesión y lo manda en el header `Authorization: Bearer <token>`.
3. Si la respuesta es 401, borra la sesión y lanza un error. El componente que llamó redirige a `/login`.
4. Si la respuesta es otro error, lanza un error con el mensaje en castellano que mandó el backend.

La referencia no trata el 401 en ningún lado. El punto 3 es la diferencia.

### Rutas de la SPA

Las rutas usan `react-router`, que ya está instalado.

| Ruta | Quién entra |
| --- | --- |
| `/` | Cualquiera. Listado de publicaciones |
| `/seccion/:section` | Cualquiera. Filtra el listado por sección |
| `/posts/:id` | Cualquiera. Una publicación. En la papelera responde que no existe |
| `/eventos` | Cualquiera. Listado de eventos |
| `/eventos/:id` | Cualquiera. Un evento |
| `/login` | Cualquiera |
| `/registro` | Cualquiera |
| `/salir` | Cualquiera. Borra la sesión y redirige a `/` |
| `/panel` | Usuario con token válido. Lista las publicaciones del usuario de la sesión |
| `/panel/nuevo` | Usuario con token válido. Formulario para crear una publicación |
| `/panel/editar/:id` | Usuario con token válido. El backend controla que sea el dueño |
| `/panel/papelera` | Usuario con token válido. Las publicaciones del usuario que están en la papelera |
| `/panel/eventos` | Usuario con token válido. Lista los eventos del usuario |
| `/panel/eventos/nuevo` | Usuario con token válido. Formulario para crear un evento |
| `/panel/eventos/editar/:id` | Usuario con token válido. El backend controla que sea el dueño |
| `/perfil` | Usuario con token válido. Su perfil, y el formulario para editarlo o dar de baja la cuenta |
| `/perfil/editar` | Usuario con token válido. El formulario de su propio perfil |
| `/admin` | Administrador con token válido. Redirige a `/admin/publicaciones` |
| `/admin/publicaciones` | Administrador con token válido. Publicaciones de todos, visibles y en la papelera |
| `/admin/publicaciones/:id` | Administrador con token válido. Detalle, también de una publicación en la papelera |
| `/admin/publicaciones/:id/editar` | Administrador con token válido. El formulario de `/panel`, con otra vuelta |
| `/admin/eventos` | Administrador con token válido. Eventos de todos |
| `/admin/eventos/:id` | Administrador con token válido. Detalle de un evento |
| `/admin/eventos/:id/editar` | Administrador con token válido. El formulario de `/panel`, con otra vuelta |
| `/admin/usuarios` | Administrador con token válido. Cuentas, con filtro por estado, cambio de rol y baja |
| `/admin/usuarios/:id` | Administrador con token válido. La cuenta, con su email, su rol y lo que publicó |
| `/admin/usuarios/:id/editar` | Administrador con token válido. Nombre, foto y descripción de esa cuenta |
| `/admin/perfil` | Administrador con token válido. Su propio perfil, sin salir del panel |
| `/admin/perfil/editar` | Administrador con token válido. El formulario de su propio perfil |

El backoffice tiene, para cada entidad, una pantalla de detalle (`/admin/publicaciones/:id`, `/admin/eventos/:id`, `/admin/usuarios/:id`) y una de edición (`.../editar`). `PUT /api/users/:id` pasó de `esMiPerfil` a `esMiPerfilOAdmin`, así que un administrador puede editar el perfil de otra cuenta. Solo puede cambiar lo que acepta `perfilSchema`, o sea nombre, foto y descripción: ni el email ni la contraseña, de modo que no puede apropiarse de una cuenta ajena. El middleware `esMiPerfil` ya no existe, porque ninguna ruta lo usaba.

`/admin` es una ruta de primer nivel, fuera del `Layout` público: el backoffice tiene su propia cáscara, con barra lateral. Sus rutas están anidadas bajo `LayoutAdmin` y un solo `RutaProtegida soloAdmin`. Un usuario común que entra ve un mensaje de que es solo para administradores, no un redireccionamiento. La interfaz del BackOffice no ofrece editar el contenido de otros.

El componente `RutaProtegida` envuelve las rutas de `/panel`. Recibe la página en la prop `element`, como el `ProtectedRoute` de la referencia. Antes de mostrar la ruta, hace dos controles:

1. Si no hay sesión, redirige a `/login`.
2. Si hay sesión pero el `exp` del token ya pasó, borra la sesión y redirige a `/login`.

El segundo control lee el `exp` con `jwt-decode`. Sin ese control, el usuario ve el panel con un token vencido y pierde lo que escribe cuando la API responde 401. El servidor sigue siendo el único que decide, porque el cliente puede falsear su reloj. El control del cliente solo evita que el usuario pierda trabajo.

Con la prop `soloAdmin` hay un tercer control: si la sesión no tiene `rol: "admin"`, muestra un mensaje en lugar de la pantalla. Es igual de cosmético: el backend responde 403 a quien no es administrador.

Al entrar, el formulario de `/login` decide el destino con el `rol` que vino en la respuesta: un administrador va a `/admin` y cualquier otra cuenta a `/panel`. Si la sesión había vencido en medio de una ruta protegida, `RutaProtegida` guarda esa ruta en `location.state.desde` y el login respeta ese destino antes que el rol, para que el usuario termine donde quería ir.

`jwt-decode` está instalado en `front/`.

### Estados de la sesión en el front

Este diagrama muestra los estados de la sesión en el navegador y lo que mueve la sesión de un estado a otro.

```mermaid
---
title: La sesion en el frontend
---
stateDiagram-v2
  state "Sin sesion" as sin
  state "Enviando login" as enviando
  state "Con sesion" as con {
    state "Token valido" as valido
    state "Token vencido, todavia no detectado" as vencido
    [*] --> valido
    valido --> vencido: pasa el tiempo y llega el exp
  }

  [*] --> sin: localStorage no tiene sesion
  [*] --> con: localStorage tiene sesion

  sin --> sin: lee el blog publico sin token
  sin --> enviando: envia el formulario de /login y zod lo acepta
  enviando --> sin: la API responde 401, credenciales incorrectas
  enviando --> valido: la API responde 200 con el token y el front lo guarda

  valido --> valido: call manda Bearer y la API responde 2xx, 400, 403 o 404
  vencido --> sin: RutaProtegida compara exp con la hora y borra la sesion
  vencido --> sin: call recibe 401 y borra la sesion
  con --> sin: el usuario entra a /salir

  note right of sin
    Las rutas de /panel redirigen a /login
  end note
```

Un 400, un 403 o un 404 no borran la sesión. Solo el 401 la borra, porque solo el 401 dice que el token ya no sirve.

## 5. El recorrido completo del token

Este diagrama de secuencia muestra el login y un pedido protegido, desde el formulario hasta MongoDB.

```mermaid
sequenceDiagram
  autonumber
  actor U as Usuario
  participant F as Front React
  participant A as API Express
  participant M as MongoDB

  U->>F: completa el formulario de /login
  F->>F: zod valida email y password
  F->>A: POST /api/auth/login
  A->>A: validate(loginSchema)
  A->>M: busca el usuario por email
  M-->>A: usuario con el hash de password
  A->>A: bcrypt.compare y jwt.sign con JWT_SECRET
  A-->>F: 200 con el token y los datos del usuario
  F->>F: guarda la sesion en el contexto y en localStorage

  U->>F: crea una publicacion en /panel
  F->>A: POST /api/posts con Authorization Bearer
  A->>A: validarToken con jwt.verify
  A->>A: validate(postSchema)
  A->>M: inserta la publicacion con userId igual a req.usuario.id
  M-->>A: publicacion creada
  A-->>F: 201 con la publicacion
```

## 6. Plan de construcción

El trabajo tiene tres etapas: las rutas de autenticación, la protección del CRUD y el consumo desde el front. Cada paso termina con una prueba. Si la prueba falla, se corrige el paso antes de seguir.

```mermaid
---
title: Plan de construccion de la autenticacion
---
stateDiagram-v2
  state "1. Rutas de autenticacion" as etapa1 {
    state "1.1 JWT_SECRET, JWT_EXPIRES_IN e instalar bcrypt" as p11
    state "1.2 Schemas de zod y validate(schema)" as p12
    state "1.3 auth.service.js con registrar y login" as p13
    state "1.4 auth.controller.js y auth.route.js" as p14
    state "Prueba con curl" as prueba1
    [*] --> p11
    p11 --> p12
    p12 --> p13
    p13 --> p14
    p14 --> prueba1
    prueba1 --> p13: login no devuelve token
    prueba1 --> [*]: registro da 201 y login devuelve un token
  }

  state "2. Proteccion del CRUD" as etapa2 {
    state "2.1 validarToken en auth.middleware.js" as p21
    state "2.2 validarToken en POST /api/posts" as p22
    state "2.3 esDuenoOAdmin en PUT, PATCH y DELETE" as p23
    state "2.4 validate(postSchema) en POST y PUT" as p24
    state "Prueba con curl" as prueba2
    [*] --> p21
    p21 --> p22
    p22 --> p23
    p23 --> p24
    p24 --> prueba2
    prueba2 --> p21: sin token no da 401
    prueba2 --> p23: otro usuario no recibe 403
    prueba2 --> [*]: sin token 401, ajeno 403, dueno 200
  }

  state "3. Consumo desde el front" as etapa3 {
    state "3.1 Contexto de sesion" as p31
    state "3.2 call en api.service.js" as p32
    state "3.3 Rutas de react-router" as p33
    state "3.4 RutaProtegida con control de exp" as p34
    state "3.5 Pantallas de login y registro" as p35
    state "Prueba en el navegador" as prueba3
    [*] --> p31
    p31 --> p32
    p32 --> p33
    p33 --> p34
    p34 --> p35
    p35 --> prueba3
    prueba3 --> p32: un 401 no lleva a /login
    prueba3 --> p34: /panel abre sin sesion
    prueba3 --> [*]: login, crear y salir funcionan
  }

  [*] --> etapa1
  etapa1 --> etapa2: hay un token para probar
  etapa2 --> etapa3: la API rechaza pedidos sin token
  etapa3 --> [*]
```

### Etapa 1, rutas de autenticación

1. Agregue `JWT_SECRET` y `JWT_EXPIRES_IN` en `back/.env.example` y en `back/.env`. Instale `bcrypt` en `back/`.
2. Escriba los schemas de zod en `back/schemas/`. Escriba `validate(schema)` en `back/middlewares/validate.middleware.js`.
3. Escriba `registrar` y `login` en `back/services/auth.service.js`. `registrar` guarda el hash de la contraseña. `login` firma el token con el payload `{ id, email, name }`.
4. Escriba `auth.controller.js` y `auth.route.js`. Registre el router en `back/main.js`.
5. Con el backend corriendo, registre un usuario con curl y haga login. Asegúrese de que la respuesta del login tiene un token.

### Etapa 2, protección del CRUD

1. Escriba `validarToken` en `back/middlewares/auth.middleware.js`.
2. Agregue `validarToken` a `POST /api/posts`. El controlador toma el `userId` de `req.usuario.id`.
3. Escriba `esDuenoOAdmin` y agréguelo a `PUT`, `PATCH` y `DELETE` de `/api/posts/:id`.
4. Agregue `validate(postSchema)` a `POST /api/posts` y a `PUT /api/posts/:id`.
5. Con el token de la etapa 1, pruebe con curl estos tres casos. Sin header, la API responde 401. Con el token de otro usuario, responde 403. Con el token del dueño, responde 200 o 201.

### Etapa 3, consumo desde el front

1. Escriba `SessionProvider` y los hooks en `front/src/context/session.context.jsx`. Envuelva la aplicación con el provider en `front/src/main.jsx`.
2. Escriba `call` en `front/src/services/api.service.js`, con el tratamiento del 401.
3. Declare las rutas de la tabla de la sección 4 con `react-router`.
4. Instale `jwt-decode` en `front/`. Escriba `RutaProtegida` con los dos controles de la sección 4.
5. Escriba las pantallas de login y registro con react-hook-form y `zodResolver`.
6. Con los dos proyectos corriendo, pruebe en el navegador. Haga login, cree una publicación y salga. Después entre a `/panel` sin sesión y asegúrese de que la SPA redirige a `/login`.

## 7. Fuera de este plan

El plan no cubre estos temas:

- Revocar un token antes de que venza. Un administrador degradado y una cuenta dada de baja conservan su token hasta 30 minutos.
- Impedir que el último administrador dé de baja su propia cuenta.
- Renovar el token antes de que venza. El enunciado no lo pide. Cuando el token vence, el usuario hace login otra vez.
- Varias pestañas con la misma sesión. Si el usuario sale en una pestaña, la otra se entera en el próximo 401.
- Login con redes sociales, como el `social-login` de la referencia.
