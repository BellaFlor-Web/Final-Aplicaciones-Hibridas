import { Link, useParams } from "react-router";
import { usePost } from "../hooks/usePost.js";
import { enlaceTexto } from "../components/Campo.jsx";
import Etiquetas from "../components/Etiquetas.jsx";
import { useSesion } from "../context/session.hooks.js";

// Nombre del sitio de un enlace externo, sin "www."
function sitio(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "el sitio externo";
  }
}

function Volver() {
  return (
    <Link to="/" className={enlaceTexto}>
      Volver a las publicaciones
    </Link>
  );
}

// Detalle de una publicacion, "/posts/:id". Lectura publica, sin token.
export default function PostDetalle() {
  const { id } = useParams();
  const { post, cargando, fallo, noExiste } = usePost(id);
  const sesion = useSesion();

  if (cargando) return <p className="text-small text-muted">Cargando publicacion</p>;

  if (fallo) {
    return (
      <div className="max-w-reading">
        <title>Publicacion no encontrada | Encuentro Iglesia</title>
        <h1 className="text-h1 tracking-tight text-ink">
          {noExiste ? "La publicacion no existe" : "No se pudo cargar la publicacion"}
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
      <title>{`${post.name} | Encuentro Iglesia`}</title>
      <p className="text-small">
        <Volver />
      </p>

      <p className="mt-8 text-label uppercase text-accent">{post.section}</p>
      <h1 className="mt-2 text-h1 tracking-tight text-ink">{post.name}</h1>
      {post.user?.name && <p className="mt-3 text-small text-muted">Por {post.user.name}</p>}
      {sesion && String(post.userId) === sesion.id && (
        <p className="mt-3 text-small">
          <Link to={`/panel/editar/${post._id}`} state={{ desde: `/posts/${post._id}` }} className={enlaceTexto}>
            Editar
          </Link>
        </p>
      )}

      {post.img && (
        <img
          src={post.img}
          alt=""
          fetchPriority="high"
          className="mt-8 aspect-video w-full rounded-card border border-line object-cover"
        />
      )}

      <p className="mt-8 whitespace-pre-line text-body text-ink">{post.description}</p>

      <Etiquetas tags={post.tags} className="mt-8" />

      {post.link && (
        <p className="mt-6 text-small">
          <a href={post.link} target="_blank" rel="noreferrer" className={enlaceTexto}>
            Ver mas en {sitio(post.link)}
            <span aria-hidden="true"> ↗</span>
          </a>
        </p>
      )}
    </article>
  );
}
