import { useEffect, useState } from "react";
import { Link } from "react-router";
import { call } from "../services/api.service.js";
import { TEXTOS_ADMIN, useErrorProtegido } from "../hooks/useErrorProtegido.js";
import AccionesPost from "../components/AccionesPost.jsx";
import { ACCIONES_POST_EN_PAPELERA, ACCIONES_POST_VISIBLE } from "../components/accionesAdmin.js";
import { botonSecundario } from "../components/Campo.jsx";
import EncabezadoAdmin from "../components/EncabezadoAdmin.jsx";
import {
  celda,
  celdaAcciones,
  celdaFirme,
  encabezado,
  envoltorioTabla,
  etiquetaSeccion,
  fila,
  filaEncabezado,
  miniatura,
  miniaturaVacia,
  tabla,
} from "../components/tabla.js";

const SIN_AUTOR = "autor desconocido";
const LISTA = "/admin/publicaciones";

// Una fila de la tabla. editable en false para la papelera: el formulario de edicion lee la
// publicacion con GET /api/posts/:id, que esconde la papelera, asi que primero hay que restaurarla.
function Fila({ post, autor, acciones, editable, alTerminar }) {
  return (
    <tr className={fila}>
      <th scope="row" className={`${celda} text-left font-normal`}>
        <div className="flex gap-3">
          {post.img ? (
            <img src={post.img} alt="" loading="lazy" className={miniatura} />
          ) : (
            <span className={miniaturaVacia} />
          )}
          <span className="min-w-0 flex-1">
            <Link to={`${LISTA}/${post._id}`} className="text-ink underline decoration-line underline-offset-4">
              {post.name}
            </Link>
            <span className="mt-1 line-clamp-1 text-small text-muted">{post.description}</span>
          </span>
        </div>
      </th>
      <td className={celda}>
        <span className={etiquetaSeccion}>{post.section}</span>
      </td>
      <td className={celdaFirme}>{autor}</td>
      <td className={celdaAcciones}>
        <AccionesPost id={post._id} acciones={acciones} alTerminar={alTerminar} textos={TEXTOS_ADMIN}>
          <Link to={`${LISTA}/${post._id}`} className={botonSecundario}>
            Ver
          </Link>
          {editable && (
            <Link to={`${LISTA}/${post._id}/editar`} state={{ desde: LISTA }} className={botonSecundario}>
              Editar
            </Link>
          )}
        </AccionesPost>
      </td>
    </tr>
  );
}

function Tabla({ titulo, children }) {
  return (
    <div className={envoltorioTabla}>
      <table className={tabla}>
        <caption className="sr-only">{titulo}</caption>
        <thead>
          <tr className={filaEncabezado}>
            <th scope="col" className={encabezado}>Publicacion</th>
            <th scope="col" className={encabezado}>Seccion</th>
            <th scope="col" className={encabezado}>Autor</th>
            <th scope="col" className={encabezado}>Acciones</th>
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

// "/admin/publicaciones". Las publicaciones de todos los autores, visibles y en la papelera,
// en filas y no en tarjetas: es una pantalla para administrar, no para leer.
// El administrador modera: no se ofrece editar el contenido de otros.
export default function AdminPublicaciones() {
  const mensajeDeError = useErrorProtegido(TEXTOS_ADMIN);
  const [estado, setEstado] = useState({ cargando: true, visibles: [], papelera: [], fallo: "" });
  // Cada accion cambia a que lista pertenece una publicacion, asi que se vuelve a pedir todo
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    // Cada publicacion trae a su autor adentro, en post.autor, asi que ya no hace falta
    // bajarse la coleccion de usuarios entera para poner un nombre en cada fila
    Promise.all([call("/api/posts"), call("/api/posts/papelera/todas")])
      .then(([visibles, papelera]) => {
        if (!vigente) return;
        setEstado({ cargando: false, visibles, papelera, fallo: "" });
      })
      .catch((error) => {
        if (!vigente) return;
        const mensaje = mensajeDeError(error);
        if (mensaje !== null) {
          setEstado({ cargando: false, visibles: [], papelera: [], fallo: mensaje });
        }
      });
    return () => {
      vigente = false;
    };
  }, [intento, mensajeDeError]);

  const recargar = () => setIntento((n) => n + 1);
  const hayDatos = !estado.cargando && !estado.fallo;

  return (
    <section>
      <title>Administrar publicaciones | Encuentro Iglesia</title>
      <EncabezadoAdmin titulo="Publicaciones" seccion="publicaciones" />

      {estado.cargando && (
        <p role="status" className="mt-8 text-small text-muted">Cargando publicaciones</p>
      )}
      {estado.fallo && <p role="alert" className="mt-8 text-small text-red-700">{estado.fallo}</p>}

      {hayDatos && (
        <>
          <h2 className="mt-10 text-h2 tracking-tight">Visibles</h2>
          {estado.visibles.length === 0 ? (
            <p className="mt-4 text-small text-muted">No hay publicaciones visibles.</p>
          ) : (
            <Tabla titulo="Publicaciones visibles en el sitio">
              {estado.visibles.map((post) => (
                <Fila
                  key={post._id}
                  post={post}
                  autor={post.autor?.name ?? post.user?.name ?? SIN_AUTOR}
                  acciones={ACCIONES_POST_VISIBLE}
                  editable
                  alTerminar={recargar}
                />
              ))}
            </Tabla>
          )}

          <h2 className="mt-12 text-h2 tracking-tight">En la papelera</h2>
          <p className="mt-3 text-small text-muted">Estas publicaciones no se ven en el sitio.</p>
          {estado.papelera.length === 0 ? (
            <p className="mt-4 text-small text-muted">La papelera esta vacia.</p>
          ) : (
            <Tabla titulo="Publicaciones en la papelera">
              {estado.papelera.map((post) => (
                <Fila
                  key={post._id}
                  post={post}
                  autor={post.user?.name ?? SIN_AUTOR}
                  acciones={ACCIONES_POST_EN_PAPELERA}
                  editable={false}
                  alTerminar={recargar}
                />
              ))}
            </Tabla>
          )}
        </>
      )}
    </section>
  );
}
