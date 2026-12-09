# Encuentro Iglesia: API

API REST en Express 5 y MongoDB. Responde solo JSON.

## Ejecución

1. Ejecute `npm install`.
2. Copie `.env.example` a `.env` y complételo. El [`README.md`](../README.md) de la raíz explica cada clave.
3. Ejecute `npm run dev`. La API escucha en `http://localhost:3333`.

## Rutas

Leer es público. Una ruta con token pide el header `Authorization: Bearer <token>`. Sin token, o con un token vencido, responde 401. Una ruta de autor pide además que el usuario del token sea el autor de la publicación o del evento, o un administrador. Si no lo es, responde 403. Una ruta de administrador responde 403 a un usuario común.

Un administrador es un usuario con `rol: "admin"`. El primero se crea con `node --env-file=.env scripts/hacer-admin.js alguien@email.com`, desde esta carpeta. Los demás, con `PATCH /api/users/:id/rol`. El rol viaja en el token, que dura 30 minutos: un cambio de rol o una baja tardan hasta ese tiempo en llegar a un token ya emitido.

### Autenticación

| Ruta | Acceso | Qué hace |
| --- | --- | --- |
| `POST /api/auth/registro` | Público | Crea un usuario común con `name`, `email` y `password`. Ignora un `rol` en el cuerpo. Responde 409 si el email ya existe |
| `POST /api/auth/login` | Público | Recibe `email` y `password`. Devuelve el usuario y el `token`. Responde 401 si los datos no coinciden |
| `GET /api/auth/yo` | Token | Devuelve el usuario del token desde la base: `_id`, `name`, `email`, `photo`, `description` y `creadoEn`. Nunca la contraseña |

### Usuarios

| Ruta | Acceso | Qué hace |
| --- | --- | --- |
| `GET /api/users` | Administrador | Lista los usuarios, sin la contraseña. Con `?estado=bajas` lista las cuentas dadas de baja y con `?estado=todas`, todas. Sin `estado`, o con `?estado=activas`, lista las activas |
| `GET /api/users/:id` | Público | Devuelve el perfil público: `name`, `photo`, `description` y `creadoEn`. Nunca el email ni el rol. Responde 404 si no existe o está dado de baja |
| `GET /api/users/:id/posts` | Público | Lista las publicaciones de un usuario. Responde 404 si el usuario no existe |
| `GET /api/users/:id/eventos` | Público | Lista los eventos de un usuario. Responde 404 si el usuario no existe |
| `PUT /api/users/:id` | El mismo usuario | Modifica `name`, `photo` o `description`. Una `photo` vacía (`""`) borra la foto. Devuelve el usuario sin la contraseña. Responde 403 si `:id` no es el usuario del token |
| `DELETE /api/users/:id` | El mismo usuario o un administrador | Da de baja la cuenta: marca el usuario con `eliminado: true`, manda sus publicaciones a la papelera y borra sus eventos. Después no puede entrar. Responde 403 si `:id` no es el usuario del token y el token no es de un administrador, y 404 si el id no existe. Dar de baja una cuenta que ya estaba de baja responde 200 |
| `PATCH /api/users/:id/rol` | Administrador | Con `{ "rol": "admin" }` hace administrador a un usuario. Con `{ "rol": "usuario" }` le quita el rol. Devuelve el usuario sin la contraseña. Responde 403 si `:id` es el usuario del token y 404 si la cuenta no existe o está dada de baja |

El token guarda el nombre del login. Si el usuario cambia su nombre, el token sigue con el nombre anterior hasta el próximo login. El front actualiza el nombre de su sesión.

### Publicaciones

| Ruta | Acceso | Qué hace |
| --- | --- | --- |
| `GET /api/posts` | Público | Lista las publicaciones. Acepta los filtros `section` y `tags` |
| `GET /api/posts/papelera` | Token | Lista las publicaciones del usuario del token que están en la papelera |
| `GET /api/posts/papelera/todas` | Administrador | Lista las publicaciones en la papelera de todos los autores, cada una con su autor en `user` (`null` si la cuenta ya no existe) |
| `GET /api/posts/:id` | Público | Devuelve una publicación con su autor. Responde 404 si está en la papelera |
| `POST /api/posts` | Token | Crea una publicación. El autor es el usuario del token. Un `link` o `img` vacío (`""`) no se guarda. Responde 401 si la cuenta del token está dada de baja |
| `PUT /api/posts/:id` | Autor o administrador | Modifica una publicación. Si `link` o `img` llega como `""`, borra ese campo |
| `PATCH /api/posts/:id` | Autor o administrador | Con `{ "eliminado": true }` manda la publicación a la papelera. Con `{ "eliminado": false }` la saca |
| `DELETE /api/posts/:id` | Autor o administrador | Borra una publicación para siempre |

Las publicaciones en la papelera no salen en las lecturas públicas. El autor y un administrador todavía pueden modificarlas, restaurarlas o borrarlas.

### Eventos

Un evento tiene `name` (3 caracteres o más), `description` (10 o más), `fecha`, `lugar` (3 o más) e `img` opcional. La `fecha` llega como `"YYYY-MM-DDTHH:mm"`, que es lo que manda un `<input type="datetime-local">`, o como fecha ISO. Sin zona horaria, se lee en la hora del servidor. Se guarda como fecha de Mongo y sale como texto ISO.

| Ruta | Acceso | Qué hace |
| --- | --- | --- |
| `GET /api/eventos` | Público | Lista los eventos ordenados por fecha, el más próximo primero |
| `GET /api/eventos/:id` | Público | Devuelve un evento con su autor, sin contraseña ni email. Responde 404 si no existe |
| `POST /api/eventos` | Token | Crea un evento. El autor es el usuario del token. Una `img` vacía (`""`) no se guarda. Responde 401 si la cuenta del token está dada de baja |
| `PUT /api/eventos/:id` | Autor o administrador | Modifica un evento. Si `img` llega como `""`, borra la imagen |
| `DELETE /api/eventos/:id` | Autor o administrador | Borra un evento para siempre. Los eventos no tienen papelera |

`data/eventos.json` tiene los eventos de ejemplo que están en la base.

Toda respuesta de error tiene la forma `{ message }`. Si los datos no pasan la validación, la API responde 400 con `{ message, errores: [{ campo, mensaje }] }`. Una ruta que no existe responde 404 con `{ message: "Ruta no encontrada" }`.

## Postman

La carpeta [`test-api/`](test-api/) tiene la colección de Postman con las rutas de la API.
