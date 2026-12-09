# CLAUDE.md

Guia para trabajar en este repositorio.

## Que es este proyecto

Parcial 2 de Aplicaciones Hibridas (cuarto cuatrimestre, turno noche). Toma el CRUD de Express
del TP1 y le agrega un frontend SPA en React. El dominio es "Encuentro Iglesia": usuarios,
publicaciones (posts) y eventos guardados en MongoDB.

El repositorio tiene dos proyectos npm independientes, cada uno con su propio `package.json`.

```
back/    API REST en Express 5 + MongoDB, solo JSON, sin vistas
front/   SPA en React 19 + Vite 8 + TailwindCSS 4
requerimientos/   enunciado del parcial, una tarea por archivo
```

## Comandos

Backend, desde `back/`:

- `npm run dev` arranca con nodemon y `--env-file=.env` en el puerto 3333.
- `node --env-file=.env main.js` arranca sin recarga automatica.

Frontend, desde `front/`:

- `npm run dev` levanta Vite en el puerto 5173.
- `npm run build` compila a `dist/`.
- `npm run preview` sirve el build.
- `npm run lint` corre oxlint.

Para trabajar hay que tener los dos corriendo a la vez, en dos terminales.

## Como se comunican los dos proyectos

Igual que en las clases de la catedra, no hay proxy de Vite. El front pide con la URL completa
del backend y el backend acepta pedidos de otro puerto con `app.use(cors())` en `back/main.js`.

Todos los pedidos pasan por `call(uri, method, body)` de `front/src/services/api.service.js`.
Ningun componente llama a `fetch` directamente. `call` antepone
`import.meta.env.VITE_API_URL || "http://localhost:3333"` y manda el token en el header
`Authorization: Bearer <token>` si hay sesion. Usa `||` y no `??` porque Vite lee una variable
vacia como `""`. `VITE_API_URL` no termina en `/api`, porque cada `uri` ya empieza con `/api`.

## Variables de entorno

`back/.env` necesita `DATABASE_URL` con la cadena de conexion de MongoDB Atlas, `JWT_SECRET`
con la clave que firma los tokens y `JWT_EXPIRES_IN` (`30m`, corto porque el rol viaja en el token). La base se llama
`AH20232CP1` por defecto, o la que diga `DATABASE_NAME`. `front/.env` tiene `VITE_API_URL`.
Los archivos `.env` estan en `.gitignore` y no se suben. Cada proyecto tiene un `.env.example`.

## Estructura del backend

El backend es solo una API: todas las rutas estan bajo `/api` y responden JSON. No hay vistas
ni archivos estaticos; las paginas del TP1 se borraron en la tarea 06.

Las capas van de afuera hacia adentro y no se saltean:

- `api/routes/` declara los endpoints y los asocia a un controlador.
- `api/controllers/` lee `req`, valida, llama al servicio y arma la respuesta HTTP.
- `services/` tiene el acceso a datos. `mongo.client.js` exporta `db`, los demas servicios
  solo hablan con colecciones de Mongo. No conocen `req` ni `res`.
- `schemas/` tiene los schemas de zod y `middlewares/` los middlewares que usan las rutas:
  `validate(schema)` para zod, y `validarToken`, `cuentaActiva`, `esAdmin`, `esDuenoOAdmin`,
  `esMiPerfilOAdmin` y `noEsMiPerfil` de `auth.middleware.js` para el JWT.
  `esDuenoOAdmin(getOwnerId, { noEncontrado, ajeno })` es una fabrica: cada router arma el
  suyo con `postService.getPostOwnerId` o `eventoService.getEventoOwnerId`.
- `scripts/hacer-admin.js` marca una cuenta como administradora. Es la unica forma de crear el
  primer admin: `node --env-file=.env scripts/hacer-admin.js alguien@email.com`.
- `services/cambios.js` tiene `armarCambios(datos)`, que arma el `$set` y `$unset` de un PUT parcial.
- `data/` tiene JSON de ejemplo. `test-api/` tiene la coleccion de Postman.

Un endpoint nuevo se agrega en ese orden: servicio, controlador, ruta, y se registra el router
en `main.js`.

## Convenciones

- JavaScript con modulos ES (`"type": "module"` en los dos proyectos). Siempre `import`, nunca
  `require`, y las importaciones relativas llevan la extension `.js`.
- Nombres de archivo con punto por rol: `post.service.js`, `user.controller.js`, `post.route.js`.
- Los mensajes de error que ve el usuario estan en castellano.
- Los estilos del front se escriben con clases de Tailwind en el JSX. Tailwind 4 se configura
  desde el plugin `@tailwindcss/vite` y el tema vive en el bloque `@theme` de
  `front/src/index.css`. No hay `tailwind.config.js` ni archivos CSS por componente.
- Los componentes usan solo tokens del tema (`bg-bg`, `text-ink`, `text-muted`, `bg-accent`,
  `border-line`, `rounded-card`, `text-h2`, `max-w-reading`). Nunca un color suelto como
  `bg-slate-700` o `bg-[#333]`. Lo que cada token significa esta en `DESIGN.md`, que es la
  referencia obligatoria antes de escribir un componente nuevo.
- Los formularios usan react-hook-form con `zodResolver`. El schema de zod del front vive en
  `front/src/schemas/`.
- El backend valida con zod. Los schemas viven en `back/schemas/` y la ruta los aplica con
  `validate(schema)` o `validate(schema, "params")` de `back/middlewares/validate.middleware.js`,
  antes del controlador. Si falla responde 400 con `{ message, errores: [{ campo, mensaje }] }`.
- Toda respuesta de error del backend es `{ message }` (mas `errores` si la rechaza zod). Nunca
  `{ error }`. Una ruta que no existe responde 404 `{ message: "Ruta no encontrada" }` desde el
  manejador del final de `back/main.js`. Un camino que si existe pero con otro metodo responde
  405 y la cabecera `Allow` con los metodos que acepta: el recurso esta, lo que no se puede es
  pedirlo asi. Los metodos los deduce `metodosDe()` recorriendo las rutas ya declaradas en
  `app.router`, no una tabla aparte, asi una ruta nueva queda cubierta sola y no hay dos listas
  que se contradigan. Ese middleware va justo antes del 404, y solo lo alcanza un pedido que
  ninguna ruta atendio.
- Desnormalizacion del autor: cada post y cada evento guardan, ademas del `userId`, una copia
  del autor en `autor: { name, photo }`. Se escribe sola al crear, con `copiaDelAutor` de
  `services/autor.js`, que la lee de la base y no del token, porque el token puede tener el
  nombre viejo hasta `JWT_EXPIRES_IN`. Sirve para mostrar quien escribio algo sin una segunda
  consulta: el detalle de un post y el de un evento pasan de dos consultas a una, y las
  pantallas `/admin/publicaciones` y `/admin/eventos` dejaron de pedir `GET /api/users` entero
  solo para poner un nombre en cada fila.
  El precio es una escritura en abanico: al editar el perfil, `userController.updatePerfil`
  llama a `postService.actualizarAutor` y `eventoService.actualizarAutor` para actualizar la
  copia en todo lo publicado. La orquestacion va en el controlador y no dentro de un servicio,
  asi `user.service.js` no tiene que conocer a los otros dos.
  **La copia es solo para mostrar.** El dueno lo dice `userId` y ninguna autorizacion mira
  `autor`: un dato viejo nunca puede convertirse en un permiso. `autor` tampoco entra por el
  cuerpo del pedido, porque los schemas de zod descartan las claves que no declaran.
  Un documento sin la copia se sigue leyendo: las lecturas caen a buscar el autor como antes.
  `scripts/copiar-autor.js` rellena los que se crearon antes de todo esto, se puede correr las
  veces que haga falta y tiene `--simular`. Antes de escribir frena si encuentra algun `userId`
  guardado como texto en vez de ObjectId, porque esos documentos no los encuentra ni ese script
  ni `getPostByUser`, y su autor no los ve en su panel.
- Los posts en la papelera tienen `eliminado: true`. Las lecturas publicas los esconden. El dueno
  los ve en `GET /api/posts/papelera`. `PATCH /api/posts/:id` con `{ "eliminado": true }` los manda
  a la papelera y con `{ "eliminado": false }` los saca.
- Los eventos (`/api/eventos`) siguen el patron de los posts, papelera incluida: `PATCH` con
  `{ "eliminado": true }` los manda a la papelera y con `false` los restaura, y `DELETE` los
  borra para siempre. Las lecturas publicas los esconden. `GET /api/eventos/papelera` es la del
  propio usuario y `GET /api/eventos/papelera/todas` (`esAdmin`) la de todos; las dos se
  declaran antes de `/:id`, si no "papelera" se tomaria como un id.
  `fecha` llega como `"YYYY-MM-DDTHH:mm"` o ISO, se guarda como Date y sale como ISO.
  Tienen `section`, obligatoria al crear y con la misma lista que los posts, que sale de
  `SECCIONES` de `post.schema.js`: una sola lista para los dos tipos de contenido.
  `GET /api/eventos?section=jovenes` filtra, y la query pasa por `eventosQuerySchema`, asi
  una seccion que no existe responde 400 en vez de una lista vacia. Los eventos creados
  antes de que existiera el campo no tienen seccion: salen en la lista completa y en
  ninguna seccion hasta que se los edite.

## Autenticacion

Esta hecha con JWT y sigue `AUTH.md`, que tiene el diseno, los diagramas en Mermaid y la tabla de
que ruta se protege con que middleware. Antes de tocar la autenticacion, se lee ese archivo.

- Backend: `POST /api/auth/registro`, `POST /api/auth/login` (devuelve el token) y
  `GET /api/auth/yo` (el usuario desde la base). `PUT /api/users/:id` modifica el perfil y pide
  `esMiPerfil`. Leer publicaciones es publico. Crear pide `validarToken` y `cuentaActiva`, que
  consulta la base y rechaza una cuenta dada de baja. Modificar y borrar piden `validarToken` y
  `esDuenoOAdmin`: pasa el dueno o un administrador. El autor de un post sale de
  `req.usuario.id`, nunca del cuerpo.
  Los servicios nunca devuelven el campo `password` de un usuario. Lo que se muestra de un usuario a
  cualquiera (`GET /api/users/:id` y el autor de posts, eventos y papelera) usa `PROYECCION_PUBLICA`
  de `user.service.js`, una proyeccion por inclusion: un campo nuevo es privado hasta que se agrega
  ahi. Nunca una proyeccion por exclusion en una lectura publica. `GET /api/posts/papelera/todas`
  (`validarToken`, `esAdmin`) es la papelera de todos los autores, para el administrador.
- Rol: un administrador tiene `rol: "admin"` en su documento de `users`. Un usuario comun no
  tiene el campo, y nunca se escribe `rol: "usuario"`. El login copia el `rol` al payload del
  token y `esAdmin` lo lee de `req.usuario.rol`, sin consultar la base. Por eso un cambio de rol
  o una baja tardan hasta `JWT_EXPIRES_IN` en llegar a un token ya emitido. El registro y el
  `PUT` del perfil no aceptan `rol`: sus schemas descartan las claves que no declaran.
  `GET /api/users` es privada: pide `validarToken` y `esAdmin`, y acepta
  `?estado=activas|bajas|todas`. `PATCH /api/users/:id/rol` con `{ "rol": "admin" }` o
  `{ "rol": "usuario" }` pide `esAdmin` y `noEsMiPerfil`, para que un admin no se quite el rol.
  `DELETE /api/users/:id` da de baja la cuenta (pide `esMiPerfilOAdmin`): soft delete con
  `eliminado: true` en el usuario, igual que los posts, y nunca se escribe `false`. Manda sus
  posts y sus eventos a la papelera.
  `PATCH /api/users/:id` con `{ "eliminado": false }` (`esAdmin`) la reactiva: esa es la
  papelera de las cuentas, y el filtro `?estado=bajas` de la lista es su vista. Con `true`
  responde 400, porque dar de baja ya tiene su ruta. Reactivar **no** restaura su contenido: al
  dar de baja todo fue a la papelera, pero algunas publicaciones podian estar ahi desde antes
  por decision del propio autor, y desde afuera no hay forma de distinguirlas. La cuenta vuelve
  y su autor restaura lo que quiera desde su papelera. Toda lectura de usuarios, y el login, filtran `eliminado: { $ne: true }`.
- Front: la sesion `{ id, email, name, photo, rol, token }` (`rol` es `"admin"` o `undefined`) vive en `SessionProvider`
  (`front/src/context/session.context.jsx`) y en `localStorage`, bajo la clave `sesion`. Los
  hooks `useSesion`, `useLogin` y `useLogout` estan en `session.hooks.js`, separados para que
  funcione el fast refresh de Vite. `RutaProtegida` envuelve las rutas que piden sesion. Con la prop
  `soloAdmin` pide ademas `rol === "admin"` y, si falta, muestra un mensaje en vez de redirigir. Es
  cosmetico: la autoridad esta en el backend.
- El avatar va ultimo en las dos barras, la del sitio publico y la del backoffice, y abre
  `PerfilModal`: un `<dialog>` nativo que se despliega debajo de el con los datos del propio perfil.
  Su prop `base` dice a donde lleva Editar, `/perfil/editar` o `/admin/perfil/editar`, asi un
  administrador no sale de su panel. Cerrar sesion tambien vive en ese panel, no suelto en la
  barra: es un enlace a `/salir`. Las pantallas `/perfil` y `/admin/perfil` siguen existiendo
  por URL.
- La nav del sitio publico ofrece Publicaciones (`/`) y Eventos (`/eventos`). Las secciones no
  son enlaces de la nav: son el filtro de las dos pantallas. En publicaciones el select de
  `App.jsx` navega a `/seccion/:section`, y en eventos el de `Eventos.jsx` pone
  `?section=` en la URL. Las dos formas se pueden compartir; la de eventos va en la query
  porque no hacia falta una ruta nueva.
- Las rutas de la SPA se declaran en `front/src/main.jsx` con `createBrowserRouter`. Las paginas
  viven en `front/src/pages/` y los componentes compartidos (`Layout`, `LayoutAdmin`, `Campo`) en
  `front/src/components/`.
- El backoffice cuelga de `/admin`, que es una ruta de primer nivel del router y no un hijo de
  `Layout`: tiene cascara propia, con barra lateral oscura en vez de la nav del sitio. Sus rutas
  van anidadas bajo `LayoutAdmin` (barra lateral, barra superior y `Outlet`) con un solo
  `RutaProtegida soloAdmin`: `/admin` redirige a `/admin/publicaciones`, y ademas estan
  `/admin/eventos` y `/admin/usuarios`. El enlace `Administracion` del menu solo lo ve un admin.
  Desde el backoffice el administrador ve, crea, edita y elimina las tres entidades: cada fila
  tiene `Ver` y `Editar`, y ademas estan `/admin/publicaciones/:id`, `/admin/eventos/:id` y
  `/admin/usuarios/:id` con su `/editar`.
  El alta de cada lista esta en un boton a la derecha del titulo, en la misma linea, no en la
  barra de arriba: `Nueva publicacion`, `Nuevo evento` o `Nueva cuenta`, hacia
  `/admin/publicaciones/nueva`, `/admin/eventos/nuevo` y `/admin/usuarios/nueva`. Lo dibuja
  `EncabezadoAdmin.jsx`, que reemplaza al `h1` suelto de las tres listas, y los tres destinos
  salen de la tabla `ALTAS` de `altaAdmin.js`: la tabla va en su propio archivo porque un
  modulo que exporta un componente y ademas una constante rompe el fast refresh de Vite.
  En un detalle no se muestra, porque ahi el titulo es el nombre del elemento. En pantalla
  angosta el boton baja debajo del titulo en vez de encogerlo.
  Las dos primeras son las mismas pantallas de `/panel` (`PostNuevo`, `EventoNuevo`) con la
  prop `volverA`, igual que las de edicion. `UsuarioNuevo` es propia del backoffice: manda
  `POST /api/auth/registro`, el mismo endpoint que el registro publico, y a proposito **no**
  hace login despues, porque si no el administrador se quedaria con la sesion de la cuenta que
  acaba de crear. Tampoco manda `rol`: la cuenta nace comun y se promueve desde el bloque
  Permisos de su ficha, que es a donde lleva al terminar. `/admin/usuarios` muestra las cuentas en dos grupos,
  Administradores y Usuarios comunes, cada uno con su cuenta al lado del titulo, y por eso no
  tiene columna Rol. El rol no se cambia desde los botones de la fila: eso vive en el bloque
  Permisos del detalle de la cuenta, con `accionDeRol` de `accionesAdmin.js`, y pide confirmacion.
  La cuenta propia no tiene ese bloque, porque `noEsMiPerfil` responde 403. Las pantallas de edicion de publicaciones y eventos son
  las mismas de `/panel`, con la prop `volverA`. Las acciones viven en
  `front/src/components/accionesAdmin.js`, compartidas por las listas y los detalles. Una
  publicacion en la papelera se puede ver pero no editar: `GET /api/posts/:id` esconde la papelera,
  asi que primero se restaura. Sus tres pantallas muestran
  filas en una tabla, con las clases de `front/src/components/tabla.js`, no tarjetas: las tarjetas
  son del sitio publico y de `/panel`. Al entrar, `/login` manda a `/admin` si el rol es admin y a
  `/panel` si no, salvo que venga de una ruta protegida guardada en `location.state.desde`. El area donde cada usuario gestiona su propio contenido vive bajo `/panel`
  (`MisPublicaciones`, `MiPapelera`, `MisEventos` y los formularios). Todas sus rutas van en
  `RutaProtegida`. Ninguna de ellas cuelga de `/admin`, que es solo del administrador.
