import { Link } from "react-router";
import Etiquetas from "./Etiquetas.jsx";

const tarjeta = "flex h-full flex-col rounded-card border border-line bg-surface p-6";

// Tarjeta de publicacion de DESIGN.md. Toda la tarjeta es un enlace al detalle.
// Con enlace={false} es una tarjeta quieta, para la papelera, donde el detalle no existe.
// prioridad: la primera tarjeta de la pagina carga su imagen enseguida, sin lazy.
// autor: nombre que se muestra abajo. Lo pasa el backoffice, donde conviven publicaciones de todos.
export default function PostCard({ post, enlace = true, prioridad = false, autor }) {
  if (!enlace) {
    return (
      <div className={tarjeta}>
        <Contenido post={post} prioridad={prioridad} autor={autor} />
      </div>
    );
  }
  return (
    <Link
      to={`/posts/${post._id}`}
      className={`${tarjeta} transition duration-150 hover:-translate-y-0.5`}
    >
      <Contenido post={post} prioridad={prioridad} autor={autor} />
    </Link>
  );
}

function Contenido({ post, prioridad, autor }) {
  return (
    <>
      {post.img && (
        <img
          src={post.img}
          alt=""
          loading={prioridad ? undefined : "lazy"}
          fetchPriority={prioridad ? "high" : undefined}
          className="mb-6 aspect-video w-full rounded-btn border border-line object-cover"
        />
      )}
      <p className="text-label uppercase text-accent">{post.section}</p>
      <h2 className="mt-2 text-h2 tracking-tight text-ink">{post.name}</h2>
      <p className="mt-3 line-clamp-3 text-body text-ink">{post.description}</p>
      <Etiquetas tags={post.tags} className="mt-auto pt-4" />
      {autor && <p className="mt-3 text-small text-muted">Por {autor}</p>}
    </>
  );
}
