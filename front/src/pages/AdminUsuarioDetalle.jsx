import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { call } from "../services/api.service.js";
import { useSesion } from "../context/session.hooks.js";
import { TEXTOS_ADMIN, useErrorProtegido } from "../hooks/useErrorProtegido.js";
import { useUsuarioAdmin } from "../hooks/useUsuarioAdmin.js";
import { accionDeRol, accionesDeCuenta } from "../components/accionesAdmin.js";
import AccionesPost from "../components/AccionesPost.jsx";
import { botonSecundario, enlaceTexto } from "../components/Campo.jsx";
import { fechaSoloDia } from "../utils/fecha.js";

const LISTA = "/admin/usuarios";

function Volver() {
  return (
    <p className="text-small">
      <Link to={LISTA} className={enlaceTexto}>
        Volver a los usuarios
      </Link>
    </p>
  );
}

// Lista de titulos que enlazan al detalle del backoffice
function Produccion({ titulo, items, base, vacio }) {
  return (
    <>
      <h2 className="mt-12 border-t border-line pt-12 text-h2 tracking-tight">{titulo}</h2>
      {items.length === 0 ? (
        <p className="mt-4 text-small text-muted">{vacio}</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-2 text-small">
          {items.map((item) => (
            <li key={item._id}>
              <Link to={`${base}/${item._id}`} className={enlaceTexto}>
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// "/admin/usuarios/:id". La cuenta con lo que solo ve un administrador, y lo que publico.
export default function AdminUsuarioDetalle() {
  const { id } = useParams();
  const sesion = useSesion();
  const navigate = useNavigate();
  const mensajeDeError = useErrorProtegido(TEXTOS_ADMIN);
  const { usuario, cargando, fallo, recargar } = useUsuarioAdmin(id);
  const [produccion, setProduccion] = useState({ posts: [], eventos: [] });

  useEffect(() => {
    let vigente = true;
    Promise.all([call(`/api/users/${id}/posts`), call(`/api/users/${id}/eventos`)])
      .then(([posts, eventos]) => vigente && setProduccion({ posts, eventos }))
      .catch((error) => vigente && mensajeDeError(error));
    return () => {
      vigente = false;
    };
  }, [id, mensajeDeError]);

  if (cargando) return <p className="text-small text-muted">Cargando cuenta</p>;

  if (!usuario) {
    return (
      <section className="max-w-reading">
        <title>Cuenta no encontrada | Backoffice</title>
        <h1 className="text-h1 tracking-tight">La cuenta no existe</h1>
        {fallo && <p className="mt-3 text-small text-red-700">{fallo}</p>}
        <div className="mt-6">
          <Volver />
        </div>
      </section>
    );
  }

  const esMiCuenta = usuario._id === sesion.id;
  const acciones = esMiCuenta ? [] : accionesDeCuenta(usuario);

  return (
    <section className="max-w-page">
      <title>{`${usuario.name} | Backoffice`}</title>
      <Volver />

      {/* Las acciones van arriba a la derecha, a la altura del nombre */}
      <div className="mt-8 flex flex-wrap items-start justify-between gap-x-8 gap-y-6">
        <div className="min-w-0 max-w-reading">
          <div className="flex flex-wrap items-center gap-6">
            {usuario.photo ? (
              <img
                src={usuario.photo}
                alt=""
                className="size-24 shrink-0 rounded-card border border-line object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex size-24 shrink-0 items-center justify-center rounded-card border border-line bg-surface text-h1 text-muted"
              >
                {usuario.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <h1 className="min-w-0 text-h1 tracking-tight break-words">{usuario.name}</h1>
          </div>

          <dl className="mt-6 grid gap-x-6 gap-y-2 text-small sm:grid-cols-[auto_1fr]">
            <dt className="text-muted">Email</dt>
            <dd className="break-all text-ink">{usuario.email}</dd>
            <dt className="text-muted">Rol</dt>
            <dd className="text-ink">{usuario.rol === "admin" ? "Administrador" : "Usuario"}</dd>
            <dt className="text-muted">Estado</dt>
            <dd className="text-ink">{usuario.eliminado ? "De baja" : "Activa"}</dd>
            {usuario.creadoEn && (
              <>
                <dt className="text-muted">Alta</dt>
                <dd className="text-ink">
                  <time dateTime={usuario.creadoEn}>{fechaSoloDia(usuario.creadoEn)}</time>
                </dd>
              </>
            )}
          </dl>

          {/* El rol se cambia aca y no entre los botones de la fila. Un cambio de rol no es una
              tarea de lista como Ver o Editar: es dar o quitar las llaves del backoffice, y pide
              haber mirado antes de quien es la cuenta. En un bloque propio entra la explicacion
              de que puede hacer hoy y de cuando le llega el cambio, que en un boton de tabla no
              cabe. La cuenta propia no lo tiene: el backend responde 403 al rol de uno mismo. */}
          {!esMiCuenta && !usuario.eliminado && (
            <div className="mt-10 rounded-card border border-line p-4">
              <h2 className="text-small font-medium text-ink">Permisos</h2>
              <p className="mt-1 text-small text-muted">
                {usuario.rol === "admin"
                  ? "Hoy entra al backoffice y puede ver, editar y eliminar el contenido y las cuentas de todos."
                  : "Hoy maneja solo su propio contenido, desde su panel. No entra al backoffice."}
              </p>
              <p className="mt-2 text-small text-muted">
                El rol viaja dentro de su token, asi que el cambio le llega cuando vuelve a iniciar
                sesion, o a la media hora como maximo.
              </p>
              <div className="mt-4">
                <AccionesPost
                  id={usuario._id}
                  acciones={accionDeRol(usuario)}
                  alTerminar={recargar}
                  textos={TEXTOS_ADMIN}
                />
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0">
          {esMiCuenta ? (
            <p className="max-w-xs text-small text-muted">
              Es tu cuenta. Para editarla o darte de baja, entra a{" "}
              <Link to="/admin/perfil" className={enlaceTexto}>
                tu perfil
              </Link>
              .
            </p>
          ) : (
            <AccionesPost
              id={usuario._id}
              acciones={acciones}
              alTerminar={() => navigate(LISTA)}
              textos={TEXTOS_ADMIN}
            >
              {!usuario.eliminado && (
                <Link
                  to={`${LISTA}/${usuario._id}/editar`}
                  state={{ desde: `${LISTA}/${usuario._id}` }}
                  className={botonSecundario}
                >
                  Editar
                </Link>
              )}
            </AccionesPost>
          )}
          {usuario.eliminado && (
            <p className="mt-3 max-w-xs text-small text-muted">
              Esta cuenta esta dada de baja: no puede iniciar sesion y no se la puede editar
              hasta que vuelva. Sus publicaciones y sus eventos estan en la papelera.
            </p>
          )}
        </div>
      </div>

      <div className="max-w-reading">
        {usuario.description && (
          <p className="mt-10 whitespace-pre-line text-body text-ink">{usuario.description}</p>
        )}

        <Produccion
          titulo="Publicaciones"
          items={produccion.posts}
          base="/admin/publicaciones"
          vacio="No tiene publicaciones visibles."
        />
        <Produccion
          titulo="Eventos"
          items={produccion.eventos}
          base="/admin/eventos"
          vacio="No tiene eventos."
        />
      </div>
    </section>
  );
}
