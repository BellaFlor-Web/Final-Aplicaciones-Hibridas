import { useEffect, useState } from "react";
import { Link } from "react-router";
import { call } from "../services/api.service.js";
import { useErrorProtegido } from "../hooks/useErrorProtegido.js";
import PostCard from "../components/PostCard.jsx";
import { botonSecundario } from "../components/Campo.jsx";
import AccionesPost, { celdaFicha, grillaFichas } from "../components/AccionesPost.jsx";

// Restaurar no pide confirmacion. Eliminar definitivamente si, porque no se puede deshacer.
const ACCIONES = [
  {
    clave: "restaurar",
    etiqueta: "Restaurar",
    pedido: (id) => call(`/api/posts/${id}`, "PATCH", { eliminado: false }),
  },
  {
    clave: "eliminar",
    etiqueta: "Eliminar definitivamente",
    pedido: (id) => call(`/api/posts/${id}`, "DELETE"),
    confirmacion: {
      pregunta: "Eliminar esta publicacion para siempre?",
      detalle: "Se borra de la base. Esta accion no se puede deshacer.",
      boton: "Si, eliminar definitivamente",
    },
  },
];

// "/panel/papelera". Las publicaciones del usuario de la sesion que estan en la papelera.
// El backend saca el usuario del token, asi que el pedido no lleva id.
export default function MiPapelera() {
  const mensajeDeError = useErrorProtegido();
  const [estado, setEstado] = useState({ cargando: true, posts: [], fallo: "" });

  useEffect(() => {
    let vigente = true;
    call("/api/posts/papelera")
      .then((posts) => vigente && setEstado({ cargando: false, posts, fallo: "" }))
      .catch((error) => {
        if (!vigente) return;
        const mensaje = mensajeDeError(error);
        if (mensaje !== null) setEstado({ cargando: false, posts: [], fallo: mensaje });
      });
    return () => {
      vigente = false;
    };
  }, [mensajeDeError]);

  // Restaurar y eliminar sacan la publicacion de la papelera: se quita de la lista sin recargar
  function quitar(id) {
    setEstado((anterior) => ({ ...anterior, posts: anterior.posts.filter((p) => p._id !== id) }));
  }

  return (
    <section>
      <title>Papelera | Encuentro Iglesia</title>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-h1 tracking-tight">Papelera</h1>
          <p className="mt-3 text-small text-muted">Estas publicaciones no se ven en el sitio.</p>
        </div>
        <Link to="/panel" className={botonSecundario}>
          Volver a mis publicaciones
        </Link>
      </div>

      {estado.cargando && <p className="mt-8 text-small text-muted">Cargando la papelera</p>}
      {estado.fallo && <p className="mt-8 text-small text-red-700">{estado.fallo}</p>}
      {!estado.cargando && !estado.fallo && estado.posts.length === 0 && (
        <p className="mt-8 text-body text-ink">La papelera esta vacia.</p>
      )}

      {estado.posts.length > 0 && (
        <ul className={grillaFichas}>
          {estado.posts.map((post) => (
            <li key={post._id} className={celdaFicha}>
              <PostCard post={post} enlace={false} />
              <AccionesPost id={post._id} acciones={ACCIONES} alTerminar={quitar} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
