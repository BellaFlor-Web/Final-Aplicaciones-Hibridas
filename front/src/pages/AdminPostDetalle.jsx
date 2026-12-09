import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { call } from "../services/api.service.js";
import { TEXTOS_ADMIN, useErrorProtegido } from "../hooks/useErrorProtegido.js";
import { ACCIONES_POST_EN_PAPELERA, ACCIONES_POST_VISIBLE } from "../components/accionesAdmin.js";
import AccionesPost from "../components/AccionesPost.jsx";
import Etiquetas from "../components/Etiquetas.jsx";
import { botonSecundario, enlaceTexto } from "../components/Campo.jsx";

const LISTA = "/admin/publicaciones";

function Volver() {
  return (
    <p className="text-small">
      <Link to={LISTA} className={enlaceTexto}>
        Volver a las publicaciones
      </Link>
    </p>
  );
}

// "/admin/publicaciones/:id". Ver una publicacion desde el backoffice, con lo que el sitio
// publico no muestra: el estado y el autor. Una publicacion en la papelera no se puede leer
// con GET /api/posts/:id, que responde 404 a todo el mundo, asi que si eso pasa se la busca
// en la papelera de todos los autores, que es un endpoint de administrador.
export default function AdminPostDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const mensajeDeError = useErrorProtegido(TEXTOS_ADMIN);
  const [estado, setEstado] = useState({ cargando: true, post: null, enPapelera: false, fallo: "" });

  useEffect(() => {
    let vigente = true;
    const guardar = (datos) => vigente && setEstado({ cargando: false, ...datos });
    const fallar = (error) => {
      const mensaje = mensajeDeError(error);
      if (mensaje !== null) guardar({ post: null, enPapelera: false, fallo: mensaje });
    };

    (async () => {
      try {
        guardar({ post: await call(`/api/posts/${id}`), enPapelera: false, fallo: "" });
      } catch (error) {
        if (error.status !== 404) return fallar(error);
        try {
          const papelera = await call("/api/posts/papelera/todas");
          const post = papelera.find((p) => p._id === id) ?? null;
          guardar({
            post,
            enPapelera: Boolean(post),
            fallo: post ? "" : "La publicacion no existe",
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

  if (estado.cargando) return <p className="text-small text-muted">Cargando publicacion</p>;

  if (!estado.post) {
    return (
      <section className="max-w-reading">
        <title>Publicacion no encontrada | Encuentro Iglesia</title>
        <h1 className="text-h1 tracking-tight">No se pudo abrir la publicacion</h1>
        <p className="mt-3 text-small text-red-700">{estado.fallo}</p>
        <div className="mt-6">
          <Volver />
        </div>
      </section>
    );
  }

  const { post, enPapelera } = estado;
  return (
    <article className="max-w-page">
      <title>{`${post.name} | Backoffice`}</title>
      <Volver />

      {/* Las acciones van arriba a la derecha, a la altura del titulo. En pantalla angosta
          bajan solas debajo del titulo, que es lo unico que entra */}
      <div className="mt-8 flex flex-wrap items-start justify-between gap-x-8 gap-y-6">
        <div className="min-w-0 max-w-reading">
          <p className="text-label uppercase text-accent">{post.section}</p>
          <h1 className="mt-2 text-h1 tracking-tight text-ink">{post.name}</h1>
          <dl className="mt-6 grid gap-x-6 gap-y-2 text-small sm:grid-cols-[auto_1fr]">
            <dt className="text-muted">Autor</dt>
            <dd className="text-ink">{post.user?.name ?? "autor desconocido"}</dd>
            <dt className="text-muted">Estado</dt>
            <dd className="text-ink">
              {enPapelera ? "En la papelera, no se ve en el sitio" : "Visible en el sitio"}
            </dd>
          </dl>
        </div>

        {/* Toda accion vuelve a la lista: ahi se ve el resultado en su seccion */}
        <div className="shrink-0">
          <AccionesPost
            id={post._id}
            acciones={enPapelera ? ACCIONES_POST_EN_PAPELERA : ACCIONES_POST_VISIBLE}
            alTerminar={() => navigate(LISTA)}
            textos={TEXTOS_ADMIN}
          >
            {/* El formulario lee la publicacion con GET /api/posts/:id, que esconde la papelera:
                una publicacion en la papelera se restaura primero y despues se edita */}
            {!enPapelera && (
              <Link
                to={`${LISTA}/${post._id}/editar`}
                state={{ desde: `${LISTA}/${post._id}` }}
                className={botonSecundario}
              >
                Editar
              </Link>
            )}
          </AccionesPost>
        </div>
      </div>

      <div className="max-w-reading">
        {post.img && (
          <img
            src={post.img}
            alt=""
            fetchPriority="high"
            className="mt-10 aspect-video w-full rounded-card border border-line object-cover"
          />
        )}

        <p className="mt-8 whitespace-pre-line text-body text-ink">{post.description}</p>
        <Etiquetas tags={post.tags} className="mt-8" />

        {post.link && (
          <p className="mt-6 text-small">
            <a href={post.link} target="_blank" rel="noreferrer" className={enlaceTexto}>
              Enlace externo de la publicacion
              <span aria-hidden="true"> ↗</span>
            </a>
          </p>
        )}
      </div>
    </article>
  );
}
