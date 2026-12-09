import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router";
import { SECCIONES, filtroSchema } from "./schemas/post.schema.js";
import { call } from "./services/api.service.js";
import { botonPrincipal, botonSecundario } from "./components/Campo.jsx";
import PostCard from "./components/PostCard.jsx";

// Pagina de inicio, "/" y "/seccion/:section". Lectura publica, sin token.
export default function App() {
  const { section = "" } = useParams();
  const navigate = useNavigate();
  // Guarda de que seccion es la respuesta. Si no coincide con la URL, todavia esta cargando
  const [resultado, setResultado] = useState({ section: null, posts: [], fallo: "" });
  // Sube con "Reintentar" para repetir el pedido
  const [intento, setIntento] = useState(0);
  const cargando = resultado.section !== section;
  const posts = cargando ? [] : resultado.posts;
  const fallo = cargando ? "" : resultado.fallo;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(filtroSchema),
    values: { section }, // el select sigue a la URL
  });

  // Trae las publicaciones cada vez que cambia la seccion de la URL
  useEffect(() => {
    let vigente = true;
    call(section ? `/api/posts?section=${section}` : "/api/posts")
      .then((datos) => vigente && setResultado({ section, posts: datos, fallo: "" }))
      .catch((error) => {
        if (!vigente) return;
        const fallo = `No se pudieron traer las publicaciones: ${error.message}`;
        setResultado({ section, posts: [], fallo });
      });
    return () => {
      vigente = false;
    };
  }, [section, intento]);

  function reintentar() {
    setResultado((anterior) => ({ ...anterior, section: null }));
    setIntento((n) => n + 1);
  }

  function buscar(datos) {
    navigate(datos.section ? `/seccion/${datos.section}` : "/");
  }

  return (
    <>
      <title>{section ? `Seccion ${section} | Encuentro Iglesia` : "Publicaciones | Encuentro Iglesia"}</title>
      <h1 className="text-h1 tracking-tight">Publicaciones</h1>

      <form onSubmit={handleSubmit(buscar)} className="mt-8 flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor="section" className="block text-small font-medium text-ink">
            Seccion
          </label>
          <select
            id="section"
            {...register("section")}
            className="mt-1 w-56 rounded-btn border border-line bg-bg px-3 py-2 text-body text-ink"
          >
            <option value="">todas</option>
            {SECCIONES.map((seccion) => (
              <option key={seccion} value={seccion}>
                {seccion}
              </option>
            ))}
          </select>
          {errors.section && (
            <p className="mt-1 text-small text-red-700">{errors.section.message}</p>
          )}
        </div>
        <button type="submit" className={botonPrincipal}>
          Ver publicaciones
        </button>
      </form>

      {fallo && (
        <div className="mt-8 max-w-reading">
          <p role="alert" className="text-small text-red-700">{fallo}</p>
          <button type="button" onClick={reintentar} className={`mt-3 ${botonSecundario}`}>
            Reintentar
          </button>
        </div>
      )}
      {cargando && <p className="mt-8 text-small text-muted">Cargando publicaciones</p>}
      {!cargando && !fallo && posts.length === 0 && (
        <p className="mt-8 text-small text-muted">
          {section ? "No hay publicaciones en esta seccion." : "Todavia no hay publicaciones."}
        </p>
      )}

      <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post, i) => (
          <li key={post._id}>
            <PostCard post={post} prioridad={i === 0} />
          </li>
        ))}
      </ul>
    </>
  );
}
