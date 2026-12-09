import { Link } from "react-router";
import { fechaConHora } from "../utils/fecha.js";

const tarjeta = "flex h-full flex-col rounded-card border border-line bg-surface p-6";

// Tarjeta de evento, con la misma forma que la de publicacion de DESIGN.md.
// Toda la tarjeta es un enlace al detalle. La fecha va arriba, donde la publicacion pone la seccion.
// Con enlace={false} es una tarjeta quieta, para la papelera, donde el detalle publico no existe.
// prioridad: la primera tarjeta de la pagina carga su imagen enseguida, sin lazy.
// autor: nombre que se muestra abajo. Lo pasa el backoffice, donde conviven eventos de todos.
export default function EventoCard({ evento, enlace = true, prioridad = false, autor }) {
  if (!enlace) {
    return (
      <div className={tarjeta}>
        <Contenido evento={evento} prioridad={prioridad} autor={autor} />
      </div>
    );
  }
  return (
    <Link
      to={`/eventos/${evento._id}`}
      className={`${tarjeta} transition duration-150 hover:-translate-y-0.5`}
    >
      <Contenido evento={evento} prioridad={prioridad} autor={autor} />
    </Link>
  );
}

function Contenido({ evento, prioridad, autor }) {
  return (
    <>
      {evento.img && (
        <img
          src={evento.img}
          alt=""
          loading={prioridad ? undefined : "lazy"}
          fetchPriority={prioridad ? "high" : undefined}
          className="mb-6 aspect-video w-full rounded-btn border border-line object-cover"
        />
      )}
      <p className="text-label uppercase text-accent">
        <time dateTime={evento.fecha}>{fechaConHora(evento.fecha)}</time>
        {/* La seccion va al lado de la fecha, no en su lugar: en un evento el cuando manda */}
        {evento.section && <span className="text-muted"> &middot; {evento.section}</span>}
      </p>
      <h2 className="mt-2 text-h2 tracking-tight text-ink">{evento.name}</h2>
      <p className="mt-3 line-clamp-3 text-body text-ink">{evento.description}</p>
      <p className="mt-auto pt-4 text-small text-muted">{evento.lugar}</p>
      {autor && <p className="mt-1 text-small text-muted">Por {autor}</p>}
    </>
  );
}
