import { Link, useParams } from "react-router";
import { useEvento } from "../hooks/useEvento.js";
import { useSesion } from "../context/session.hooks.js";
import { fechaConHora } from "../utils/fecha.js";
import { enlaceTexto } from "../components/Campo.jsx";

function Volver() {
  return (
    <Link to="/eventos" className={enlaceTexto}>
      Volver a los eventos
    </Link>
  );
}

// Detalle de un evento, "/eventos/:id". Lectura publica, sin token.
export default function EventoDetalle() {
  const { id } = useParams();
  const { evento, cargando, fallo, noExiste } = useEvento(id);
  const sesion = useSesion();

  if (cargando) return <p className="text-small text-muted">Cargando evento</p>;

  if (fallo) {
    return (
      <div className="max-w-reading">
        <title>Evento no encontrado | Encuentro Iglesia</title>
        <h1 className="text-h1 tracking-tight text-ink">
          {noExiste ? "El evento no existe" : "No se pudo cargar el evento"}
        </h1>
        {!noExiste && <p className="mt-3 text-small text-red-700">{fallo}</p>}
        <p className="mt-6 text-small">
          <Volver />
        </p>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-reading">
      <title>{`${evento.name} | Encuentro Iglesia`}</title>
      <p className="text-small">
        <Volver />
      </p>

      <h1 className="mt-8 text-h1 tracking-tight text-ink">{evento.name}</h1>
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
        {evento.user?.name && (
          <>
            <dt className="text-muted">Organiza</dt>
            <dd className="text-ink">{evento.user.name}</dd>
          </>
        )}
      </dl>
      {sesion && String(evento.userId) === sesion.id && (
        <p className="mt-3 text-small">
          <Link
            to={`/panel/eventos/editar/${evento._id}`}
            state={{ desde: `/eventos/${evento._id}` }}
            className={enlaceTexto}
          >
            Editar
          </Link>
        </p>
      )}

      {evento.img && (
        <img
          src={evento.img}
          alt=""
          fetchPriority="high"
          className="mt-8 aspect-video w-full rounded-card border border-line object-cover"
        />
      )}

      <p className="mt-8 whitespace-pre-line text-body text-ink">{evento.description}</p>
    </article>
  );
}
