# Rutas de la API, para comprobar

## Link front-end (GitHub Pages)

https://bellaflor-web.github.io/Final-Aplicaciones-Hibridas/

## Link back-end (Vercel)

https://final-aplicaciones-hibridas-back.vercel.app

## Enlaces que se abren con un click

Estos muestran el JSON directamente en el navegador.

**Publicaciones**

- https://final-aplicaciones-hibridas-back.vercel.app/api/posts
- https://final-aplicaciones-hibridas-back.vercel.app/api/posts?section=jovenes
- https://final-aplicaciones-hibridas-back.vercel.app/api/posts/6b1870d6543268888d74e640

**Eventos**

- https://final-aplicaciones-hibridas-back.vercel.app/api/eventos
- https://final-aplicaciones-hibridas-back.vercel.app/api/eventos?section=jovenes
- https://final-aplicaciones-hibridas-back.vercel.app/api/eventos/6b1870d9543268888d74e654

**Usuarios**

- https://final-aplicaciones-hibridas-back.vercel.app/api/users/6b1870d5543268888d74e639
- https://final-aplicaciones-hibridas-back.vercel.app/api/users/6b1870d5543268888d74e639/posts
- https://final-aplicaciones-hibridas-back.vercel.app/api/users/6b1870d5543268888d74e639/eventos

Las secciones son `general`, `jovenes`, `matrimonios`, `educacion` y `multimedia`.

## Enlaces que al hacer click devuelven un error, y está bien

No están rotos: o piden un token, que la barra de direcciones del navegador no manda, o solo
existen para POST, y el navegador pide con GET. Se prueban con `curl` o Postman, como se explica
más abajo.

| Enlace | Responde | Por qué |
| --- | --- | --- |
| https://final-aplicaciones-hibridas-back.vercel.app/api/auth/yo | `401` | Pide token |
| https://final-aplicaciones-hibridas-back.vercel.app/api/users | `401` | Pide token, y además ser administrador |
| https://final-aplicaciones-hibridas-back.vercel.app/api/posts/papelera | `401` | Pide token |
| https://final-aplicaciones-hibridas-back.vercel.app/api/posts/papelera/todas | `401` | Pide token de administrador |
| https://final-aplicaciones-hibridas-back.vercel.app/api/eventos/papelera | `401` | Pide token |
| https://final-aplicaciones-hibridas-back.vercel.app/api/eventos/papelera/todas | `401` | Pide token de administrador |
| https://final-aplicaciones-hibridas-back.vercel.app/api/auth/registro | `405` | Existe solo para POST. La cabecera `Allow` lo dice |
| https://final-aplicaciones-hibridas-back.vercel.app/api/auth/login | `405` | Existe solo para POST |
| https://final-aplicaciones-hibridas-back.vercel.app/api/eventos?section=noexiste | `400` | La sección no está en la lista |
| https://final-aplicaciones-hibridas-back.vercel.app/api/posts/esto-no-es-un-id | `400` | El id no tiene forma de ObjectId |
| https://final-aplicaciones-hibridas-back.vercel.app/api/posts/000000000000000000000000 | `404` | El id es válido pero no hay nada con ese id |
| https://final-aplicaciones-hibridas-back.vercel.app/ | `404` | La API no tiene nada en la raíz, solo rutas bajo `/api` |

Los ids de los ejemplos son los del contenido que hay ahora. Si se vuelve a sembrar la base,
cambian, pero las listas (`/api/posts`, `/api/eventos`) siguen sirviendo para sacar otros.

## La lista completa

Son 27 rutas. Todo lo que figura acá se probó contra la URL de Vercel, no contra una copia local.

## Antes de empezar

**Las rutas públicas se abren directo en el navegador.** Por ejemplo:

- https://final-aplicaciones-hibridas-back.vercel.app/api/posts
- https://final-aplicaciones-hibridas-back.vercel.app/api/eventos

**Las demás necesitan un token**, y la barra de direcciones del navegador no lo manda. Si abre
`/api/auth/yo` ahí va a recibir `401`, y es la respuesta correcta. Para esas hace falta `curl`,
Postman o la consola del navegador.

**Para obtener un token no hace falta ninguna credencial nuestra**: el registro es público.

```bash
API=https://final-aplicaciones-hibridas-back.vercel.app

# 1. Crear una cuenta propia
curl -s -X POST $API/api/auth/registro \
  -H 'Content-Type: application/json' \
  -d '{"name":"Profesor","email":"profesor@ejemplo.com","password":"loquesea"}'

# 2. Entrar y guardar el token
TOKEN=$(curl -s -X POST $API/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"profesor@ejemplo.com","password":"loquesea"}' \
  | grep -o '"token":"[^"]*' | cut -d'"' -f4)

# 3. Usarlo
curl -s $API/api/auth/yo -H "Authorization: Bearer $TOKEN"
```

Esa cuenta nace como usuario común. Las rutas de administrador están marcadas más abajo y
necesitan una cuenta con `rol: "admin"`; las credenciales de una van aparte, con la entrega.

El token dura 30 minutos. Pasado ese rato, repita el paso 2.

## Autenticación

| Método | Ruta | Quién puede | Qué hace |
| --- | --- | --- | --- |
| POST | `/api/auth/registro` | cualquiera | Crea una cuenta. Devuelve `201` y el usuario, sin la contraseña. No acepta `rol`: toda cuenta nace común |
| POST | `/api/auth/login` | cualquiera | Devuelve el token. `401` si el email o la contraseña no coinciden, sin decir cuál de los dos |
| GET | `/api/auth/yo` | con sesión | El usuario del token, leído de la base |

```bash
curl -s $API/api/auth/yo -H "Authorization: Bearer $TOKEN"
```

## Usuarios

| Método | Ruta | Quién puede | Qué hace |
| --- | --- | --- | --- |
| GET | `/api/users` | **solo admin** | Todas las cuentas. Acepta `?estado=activas\|bajas\|todas` |
| GET | `/api/users/:id` | cualquiera | Una cuenta. **No devuelve el email**: lo público es nombre, foto, descripción y fecha de alta |
| GET | `/api/users/:id/posts` | cualquiera | Las publicaciones de esa cuenta |
| GET | `/api/users/:id/eventos` | cualquiera | Los eventos de esa cuenta |
| PUT | `/api/users/:id` | el dueño o un admin | Edita nombre, foto y descripción. No toca el email ni la contraseña |
| DELETE | `/api/users/:id` | el dueño o un admin | Da de baja la cuenta y manda su contenido a la papelera. No la borra |
| PATCH | `/api/users/:id` | **solo admin** | `{"eliminado": false}` reactiva una cuenta dada de baja. Con `true` responde `400`, porque para dar de baja está DELETE |
| PATCH | `/api/users/:id/rol` | **solo admin** | `{"rol": "admin"}` o `{"rol": "usuario"}`. Un admin no puede quitarse el rol a sí mismo |

```bash
# Publico: fijese que no viene el email
curl -s $API/api/users/6b1870d5543268888d74e63b

# Solo admin: con una cuenta comun responde 403
curl -s $API/api/users -H "Authorization: Bearer $TOKEN"
```

## Publicaciones

| Método | Ruta | Quién puede | Qué hace |
| --- | --- | --- | --- |
| GET | `/api/posts` | cualquiera | Las publicaciones visibles. Esconde la papelera |
| GET | `/api/posts/:id` | cualquiera | Una publicación con su autor. Una que está en la papelera responde `404` |
| GET | `/api/posts/papelera` | con sesión | La papelera propia |
| GET | `/api/posts/papelera/todas` | **solo admin** | La papelera de todos los autores |
| POST | `/api/posts` | con sesión | Crea. El autor sale del token, nunca del cuerpo |
| PUT | `/api/posts/:id` | el autor o un admin | Edita |
| PATCH | `/api/posts/:id` | el autor o un admin | `{"eliminado": true}` manda a la papelera, `false` restaura |
| DELETE | `/api/posts/:id` | el autor o un admin | Borra para siempre |

```bash
curl -s $API/api/posts

# Un id con forma invalida lo frena el middleware validarId, antes de buscar nada
curl -s $API/api/posts/esto-no-es-un-id            # 400, "El id no es valido"

# Un id bien formado pero que no existe si llega a la base
curl -s $API/api/posts/000000000000000000000000   # 404, "Post no encontrado"

curl -s -X POST $API/api/posts \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"name":"Prueba","description":"Texto largo para pasar la validacion.","section":"general","tags":["prueba"]}'
```

Las secciones son `general`, `jovenes`, `matrimonios`, `educacion` y `multimedia`.

## Eventos

Siguen el mismo patrón que las publicaciones, papelera incluida.

| Método | Ruta | Quién puede | Qué hace |
| --- | --- | --- | --- |
| GET | `/api/eventos` | cualquiera | Los eventos visibles. `?section=jovenes` filtra; una sección que no existe responde `400` y no una lista vacía |
| GET | `/api/eventos/:id` | cualquiera | Un evento con su autor |
| GET | `/api/eventos/papelera` | con sesión | La papelera propia |
| GET | `/api/eventos/papelera/todas` | **solo admin** | La papelera de todos |
| POST | `/api/eventos` | con sesión | Crea. `fecha` acepta `"2027-10-10T19:00"` o ISO. `section` es obligatoria |
| PUT | `/api/eventos/:id` | el autor o un admin | Edita |
| PATCH | `/api/eventos/:id` | el autor o un admin | Papelera y restaurar |
| DELETE | `/api/eventos/:id` | el autor o un admin | Borra para siempre |

```bash
curl -s "$API/api/eventos?section=jovenes"
curl -s "$API/api/eventos?section=noexiste"    # 400, no una lista vacia
```

## Qué significa cada código

| Código | Cuándo |
| --- | --- |
| `200` | Salió bien |
| `201` | Se creó algo. Lo devuelven POST `/api/posts`, `/api/eventos` y `/api/auth/registro` |
| `400` | El cuerpo, la query o el `:id` no pasaron la validación de zod. Trae `errores` con un mensaje por campo. Un `:id` que no tiene forma de ObjectId se frena acá, antes de tocar la base |
| `401` | Falta el token, está vencido o no es válido |
| `403` | Hay sesión, pero esa cuenta no puede hacer eso: no es el autor ni es administradora |
| `404` | Esa dirección no existe, o el recurso no está. Un id con forma válida que no corresponde a nada cae acá |
| `405` | La dirección existe pero no con ese método. La cabecera `Allow` dice con cuáles sí |

Todo error responde `{ "message": "..." }`. Si lo rechazó zod, además trae `errores`:

```json
{"message":"Datos invalidos","errores":[
  {"campo":"name","mensaje":"El nombre debe tener al menos 2 caracteres"},
  {"campo":"email","mensaje":"El email es obligatorio"}]}
```

El `405` se ve así, por ejemplo al abrir `/api/auth/registro` en el navegador, que es POST:

```
HTTP/2 405
allow: POST
{"message":"El metodo GET no esta permitido en esta ruta. Se puede: POST"}
```

## Resultados medidos

Esta tabla no es lo que debería pasar: es lo que pasó al correr cada caso contra la URL de
Vercel. La cuenta y el contenido que se crearon para probar se borraron después.

| Método | Ruta | Quién llamó | Respondió |
| --- | --- | --- | --- |
| POST | `/api/auth/registro` | con el cuerpo incompleto | `400` con un error por campo |
| POST | `/api/auth/login` | cualquiera | `200` con el token |
| GET | `/api/auth/yo` | sin token | `401` |
| GET | `/api/auth/yo` | con sesión | `200` con los datos propios |
| GET | `/api/users` | sin token | `401` |
| GET | `/api/users` | usuario común | `403` |
| GET | `/api/users` | admin | `200` |
| GET | `/api/users/:id` | cualquiera | `200`, sin el email |
| GET | `/api/users/:id/posts` | cualquiera | `200` |
| GET | `/api/users/:id/eventos` | cualquiera | `200` |
| PUT | `/api/users/:id` | el dueño | `200` |
| PUT | `/api/users/:id` | otra cuenta | `403` |
| PATCH | `/api/users/:id/rol` | usuario común | `403` |
| PATCH | `/api/users/:id` | admin | `200`, reactiva |
| GET | `/api/posts` | cualquiera | `200` |
| GET | `/api/posts?section=jovenes` | cualquiera | `200` |
| GET | `/api/posts/:id` | cualquiera | `200` con su autor |
| GET | `/api/posts/papelera` | sin token | `401` |
| GET | `/api/posts/papelera` | con sesión | `200`, la propia |
| GET | `/api/posts/papelera/todas` | usuario común | `403` |
| GET | `/api/posts/papelera/todas` | admin | `200` |
| POST | `/api/posts` | con sesión | `201` |
| PUT | `/api/posts/:id` | el autor | `200` |
| PUT | `/api/posts/:id` | otra cuenta | `403` |
| PATCH | `/api/posts/:id` | el autor | `200`, a la papelera y de vuelta |
| DELETE | `/api/posts/:id` | el autor | `200` |
| GET | `/api/eventos` | cualquiera | `200` |
| GET | `/api/eventos?section=jovenes` | cualquiera | `200` |
| GET | `/api/eventos?section=noexiste` | cualquiera | `400` |
| GET | `/api/eventos/:id` | cualquiera | `200` |
| GET | `/api/eventos/papelera` | con sesión | `200` |
| GET | `/api/eventos/papelera/todas` | admin | `200` |
| POST | `/api/eventos` | con sesión | `201` |
| PUT | `/api/eventos/:id` | el autor | `200` |
| PATCH | `/api/eventos/:id` | el autor | `200` |
| DELETE | `/api/eventos/:id` | el autor | `200` |
| DELETE | `/api/users/:id` | el dueño | `200`, da de baja |
| GET | `/api/auth/yo` | token de una cuenta dada de baja | `404` |

Esa última fila merece una explicación. Al dar de baja una cuenta, el token que ya se emitió
sigue firmado y válido hasta que vence, porque la firma no se puede revocar. Lo que pasa es que
la cuenta ya no se encuentra al leerla, y por eso responde `404`. Las rutas que escriben usan
además el middleware `cuentaActiva`, que consulta la base y rechaza una cuenta dada de baja.
Por eso `JWT_EXPIRES_IN` son 30 minutos: esa es la ventana en que un token viejo conserva lo
que decía.
