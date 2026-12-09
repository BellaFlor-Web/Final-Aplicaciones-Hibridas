# Encuentro Iglesia

Blog de publicaciones de una iglesia. Es el Final de Aplicaciones Híbridas.

## El sitio publicado

| | |
| ----- | ----------------------------------------------------------- |
| Sitio | https://bellaflor-web.github.io/Final-Aplicaciones-Hibridas/ |
| API   | https://final-aplicaciones-hibridas-back.vercel.app          |

El front se publica en GitHub Pages con `.github/workflows/deploy.yml`, que en cada push a `main` compila `front/` y sube `front/dist` a la rama `gh-pages`. La API corre en Vercel.

La URL de la API se hornea en el front al compilar, con `VITE_API_URL`, que define ese workflow. El `front/.env` solo se usa en desarrollo.

Las rutas de la API que piden sesión, como `/api/auth/yo`, responden 401 si se abren en el navegador, porque la barra de direcciones no manda el token. Las públicas sí se pueden abrir directo: `/api/posts` y `/api/eventos`.

## De qué trata

Es el sitio de una comunidad de iglesia. Los miembros cuentan lo que pasa en la iglesia y anuncian sus actividades.

El sitio tiene tres entidades:

- Usuarios: los miembros. Cada uno tiene nombre, email, foto y una descripción.
- Publicaciones: notas del blog. Cada una tiene una sección, como jóvenes o matrimonios, y etiquetas.
- Eventos: actividades con fecha, hora y lugar, como un retiro o un concierto.

Un visitante sin cuenta puede leer las publicaciones y los eventos, y ver quién los escribió.

Un usuario con sesión puede hacer lo mismo y además:

- Crear publicaciones y eventos.
- Modificar o borrar sus publicaciones y sus eventos. No puede tocar los de otro usuario.
- Mandar sus publicaciones a la papelera y restaurarlas.
- Modificar su perfil: nombre, foto y descripción.

Una cuenta administradora entra además al backoffice, en `/admin`, donde ve, crea, edita y elimina las tres entidades, gestiona las cuentas y revisa las papeleras.

- `back/`: API REST en Express 5 y MongoDB. Usa el puerto 3333.
- `front/`: SPA en React 19, Vite 8 y Tailwind 4. Usa el puerto 5173.

Necesita Node.js 20 o superior y una base en MongoDB Atlas.

## Instalación

```bash
cd back && npm install
cd ../front && npm install
```

## Variables de entorno

Copie los archivos de ejemplo y complételos:

```bash
cp back/.env.example back/.env
cp front/.env.example front/.env
```

| Archivo      | Clave            | Valor                                                                                     |
| ------------ | ---------------- | ----------------------------------------------------------------------------------------- |
| `back/.env`  | `DATABASE_URL`   | La cadena de conexión de MongoDB Atlas                                                    |
| `back/.env`  | `DATABASE_NAME`  | `AH20232CP1`                                                                              |
| `back/.env`  | `PORT`           | `3333`                                                                                    |
| `back/.env`  | `JWT_SECRET`     | Una clave larga y aleatoria. Firma los tokens                                             |
| `back/.env`  | `JWT_EXPIRES_IN` | `30m`. Es lo que dura un token. Es corto porque el rol de administrador viaja en el token |
| `front/.env` | `VITE_API_URL`   | `http://localhost:3333`, sin `/api` al final                                              |

Este comando genera una clave para `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Ejecución

Abra dos terminales:

```bash
cd back && npm run dev
cd front && npm run dev
```

Después abra `http://localhost:5173`.

Para crear una publicación, regístrese en `/registro`.

## Otros comandos

Ejecute estos comandos en `front/`:

- `npm run build` compila el front en `front/dist/`.
- `npm run preview` sirve el front compilado.
- `npm run lint` revisa el código con oxlint.

## Documentación

- [`RUTAS.md`](RUTAS.md): las 27 rutas de la API con su URL completa de Vercel, quién puede llamar a cada una y qué responde, para comprobarlas.
- [`back/README.md`](back/README.md): las rutas de la API.
- [`AUTH.md`](AUTH.md): la autenticación con JWT.
- [`DESIGN.md`](DESIGN.md): el sistema de diseño del front.
- [`CLAUDE.md`](CLAUDE.md): la estructura y las convenciones del código.
