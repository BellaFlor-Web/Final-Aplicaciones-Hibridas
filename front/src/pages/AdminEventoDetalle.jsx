import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { call } from "../services/api.service.js";
import { TEXTOS_ADMIN, useErrorProtegido } from "../hooks/useErrorProtegido.js";
import {
  ACCIONES_EVENTO_EN_PAPELERA,
  ACCIONES_EVENTO_VISIBLE,
} from "../components/accionesAdmin.js";
import AccionesPost from "../components/AccionesPost.jsx";
import { botonSecundario, enlaceTexto } from "../components/Campo.jsx";
import { fechaConHora } from "../utils/fecha.js";

const LISTA = "/admin/eventos";

function Volver() {
  return (
    <p className="text-small">
      <Link to={LISTA} className={enlaceTexto}>
        Volver a los eventos
      </Link>
    </p>
  );
}

// "/admin/eventos/:id". Ver un evento desde el backoffice. Un evento en la papelera no se puede
// leer con GET /api/eventos/:id, que responde 404 a todo el mundo, asi que si eso pasa se lo
// busca en la papelera de todos los autores, que es un endpoint de administrador.
// Es el mismo camino que hace AdminPostDetalle con una publicacion en la papelera.
export default function AdminEventoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const mensajeDeError = useErrorProtegido(TEXTOS_ADMIN);
  const [estado, setEstado] = useState({ cargando: true, evento: null, enPapelera: false, fallo: "" });

  useEffect(() => {
    let vigente = true;
    const guardar = (datos) => vigente && setEstado({ cargando: false, ...datos });
    const fallar = (error) => {
      const mensaje = mensajeDeError(error);
      if (mensaje !== null) guardar({ evento: null, enPapelera: false, fallo: mensaje });
    };

    (async () => {
      try {
        guardar({ evento: await call(`/api/eventos/${id}`), enPapelera: false, fallo: "" });
      } catch (error) {
        if (error.status !== 404) return fallar(error);
        try {
          const papelera = await call("/api/eventos/papelera/todas");
          const evento = papelera.find((e) => e._id === id) ?? null;
          guardar({
            evento,
            enPapelera: Boolean(evento),
            fallo: evento ? "" : "El evento no existe",
          });
        } catch (otro) {
          fallar(otro);
        }
      }
    })();

    return () => {
      vigente = false;
    };
  }, [id, mensajeDeError]);

  const { evento, enPapelera, cargando, fallo } = estado;

  if (cargando) return <p className="text-small text-muted">Cargando evento</p>;

  if (!evento) {
    return (
      <section className="max-w-reading">
        <title>Evento no encontrado | Backoffice</title>
        <h1 className="text-h1 tracking-tight">No se pudo abrir el evento</h1>
        {fallo && <p className="mt-3 text-small text-red-700">{fallo}</p>}
        <div className="mt-6">
          <Volver />
        </div>
      </section>
    );
  }

  return (
    <article className="max-w-page">
      <title>{`${evento.name} | Backoffice`}</title>
      <Volver />

      {/* Las acciones van arriba a la derecha, a la altura del titulo */}
      <div className="mt-8 flex flex-wrap items-start justify-between gap-x-8 gap-y-6">
        <div className="min-w-0 max-w-reading">
          <h1 className="text-h1 tracking-tight text-ink">{evento.name}</h1>
          <dl className="mt-6 grid gap-x-6 gap-y-2 text-small sm:grid-cols-[auto_1fr]">
            <dt className="text-muted">Cuando</dt>
            <dd className="text-ink">
              <time dateTime={evento.fecha}>{fechaConHora(evento.fecha)}</time>
            </dd>
            <dt className="text-muted">Donde</dt>
            <dd className="text-ink">{evento.lugar}</dd>
            {evento.section && (
              <>
                <dt className="text-muted">Seccion</dt>
                <dd className="text-ink">{evento.section}</dd>
              </>
            )}
            <dt className="text-muted">Organiza</dt>
            <dd className="text-ink">
              {evento.autor?.name ?? evento.user?.name ?? "autor desconocido"}
            </dd>
            <dt className="text-muted">Estado</dt>
            <dd className="text-ink">{enPapelera ? "En la papelera" : "Visible en el sitio"}</dd>
          </dl>
        </div>

        <div className="shrink-0">
          {/* Una pantalla no ofrece una accion que vaya a fallar: en la papelera no hay Editar,
              porque el formulario lee por GET /api/eventos/:id, que esconde la papelera */}
          <AccionesPost
            id={evento._id}
            acciones={enPapelera ? ACCIONES_EVENTO_EN_PAPELERA : ACCIONES_EVENTO_VISIBLE}
            alTerminar={() => navigate(LISTA)}
            textos={TEXTOS_ADMIN}
          >
            {!enPapelera && (
              <Link
                to={`${LISTA}/${evento._id}/editar`}
                state={{ desde: `${LISTA}/${evento._id}` }}
                className={botonSecundario}
              >
                Editar
              </Link>
            )}
          </AccionesPost>
          {enPapelera && (
            <p className="mt-3 max-w-xs text-small text-muted">
              Para editarlo, primero hay que restaurarlo.
            </p>
          )}
        </div>
      </div>

      <div className="max-w-reading">
        {evento.img && (
          <img
            src={evento.img}
            alt=""
            fetchPriority="high"
            className="mt-10 aspect-video w-full rounded-card border border-line object-cover"
          />
        )}

        <p className="mt-8 whitespace-pre-line text-body text-ink">{evento.description}</p>
      </div>
    </article>
  );
}
