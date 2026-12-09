import { useEffect, useState } from "react";
import { Link } from "react-router";
import { call } from "../services/api.service.js";
import { useSesion } from "../context/session.hooks.js";
import { useErrorProtegido } from "../hooks/useErrorProtegido.js";
import PostCard from "../components/PostCard.jsx";
import { botonPrincipal, botonSecundario } from "../components/Campo.jsx";
import AccionesPost, { celdaFicha, grillaFichas } from "../components/AccionesPost.jsx";

// Acciones de cada publicacion del panel. Papelera y eliminar piden confirmacion.
const ACCIONES = [
  {
    clave: "papelera",
    etiqueta: "Enviar a la papelera",
    pedido: (id) => call(`/api/posts/${id}`, "PATCH", { eliminado: true }),
    confirmacion: {
      pregunta: "Enviar esta publicacion a la papelera?",
      detalle: "Deja de verse en el sitio. Se puede restaurar desde la papelera.",
      boton: "Si, enviar a la papelera",
    },
  },
  {
    clave: "eliminar",
    etiqueta: "Eliminar",
    pedido: (id) => call(`/api/posts/${id}`, "DELETE"),
    confirmacion: {
      pregunta: "Eliminar esta publicacion?",
      detalle: "Se borra para siempre. Esta accion no se puede deshacer.",
      boton: "Si, eliminar",
    },
  },
];

// "/panel". Panel con las publicaciones del usuario de la sesion.
export default function MisPublicaciones() {
  const sesion = useSesion();
  const mensajeDeError = useErrorProtegido();
  const [estado, setEstado] = useState({ cargando: true, posts: [], fallo: "" });

  useEffect(() => {
    let vigente = true;
    call(`/api/users/${sesion.id}/posts`)
      .then((posts) => vigente && setEstado({ cargando: false, posts, fallo: "" }))
      .catch((error) => {
        if (!vigente) return;
        const mensaje = mensajeDeError(error);
        if (mensaje !== null) setEstado({ cargando: false, posts: [], fallo: mensaje });
      });
    return () => {
      vigente = false;
    };
  }, [sesion.id, mensajeDeError]);

  // Saca la publicacion de la lista sin volver a pedir todo
  function quitar(id) {
    setEstado((anterior) => ({ ...anterior, posts: anterior.posts.filter((p) => p._id !== id) }));
  }

  return (
    <section>
      <title>Mis publicaciones | Encuentro Iglesia</title>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-h1 tracking-tight">Mis publicaciones</h1>
        <div className="flex flex-wrap gap-3">
          <Link to="/panel/eventos" className={botonSecundario}>
            Mis eventos
          </Link>
          <Link to="/panel/papelera" className={botonSecundario}>
            Ver la papelera
          </Link>
          <Link to="/panel/nuevo" className={botonPrincipal}>
            Nueva publicacion
          </Link>
        </div>
      </div>

      {estado.cargando && <p className="mt-8 text-small text-muted">Cargando publicaciones</p>}
      {estado.fallo && <p className="mt-8 text-small text-red-700">{estado.fallo}</p>}
      {!estado.cargando && !estado.fallo && estado.posts.length === 0 && (
        <p className="mt-8 text-body text-ink">Todavia no escribiste ninguna publicacion.</p>
      )}

      {estado.posts.length > 0 && (
        <ul className={grillaFichas}>
          {estado.posts.map((post) => (
            <li key={post._id} className={celdaFicha}>
              <PostCard post={post} />
              <AccionesPost id={post._id} acciones={ACCIONES} alTerminar={quitar}>
                <Link to={`/panel/editar/${post._id}`} state={{ desde: "/panel" }} className={botonSecundario}>
                  Editar
                </Link>
              </AccionesPost>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
