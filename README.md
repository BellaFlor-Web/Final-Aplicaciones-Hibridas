# Encuentro Iglesia

Blog de publicaciones de una iglesia. Es el Final de Aplicaciones Híbridas.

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

Para crear una publicación, regístrese en `/registro`. Los usuarios que vienen del TP1 no tienen email ni contraseña. Por eso sus publicaciones solo se pueden leer.

## Otros comandos

Ejecute estos comandos en `front/`:

- `npm run build` compila el front en `front/dist/`.
- `npm run preview` sirve el front compilado.
- `npm run lint` revisa el código con oxlint.

## Documentación

- [`back/README.md`](back/README.md): las rutas de la API.
- [`AUTH.md`](AUTH.md): la autenticación con JWT.
- [`DESIGN.md`](DESIGN.md): el sistema de diseño del front.
- [`CLAUDE.md`](CLAUDE.md): la estructura y las convenciones del código.
