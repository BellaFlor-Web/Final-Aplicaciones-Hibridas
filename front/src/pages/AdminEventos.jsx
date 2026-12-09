import { useEffect, useState } from "react";
import { Link } from "react-router";
import { call } from "../services/api.service.js";
import { TEXTOS_ADMIN, useErrorProtegido } from "../hooks/useErrorProtegido.js";
import { fechaSoloDia, horaSola } from "../utils/fecha.js";
import AccionesPost from "../components/AccionesPost.jsx";
import {
  ACCIONES_EVENTO_VISIBLE,
  ACCIONES_EVENTO_EN_PAPELERA,
} from "../components/accionesAdmin.js";
import { botonSecundario } from "../components/Campo.jsx";
import EncabezadoAdmin from "../components/EncabezadoAdmin.jsx";
import {
  celda,
  celdaAcciones,
  celdaFirme,
  encabezado,
  etiquetaSeccion,
  envoltorioTabla,
  fila,
  filaEncabezado,
  miniatura,
  miniaturaVacia,
  tabla,
} from "../components/tabla.js";

const SIN_AUTOR = "autor desconocido";
const LISTA = "/admin/eventos";

function Tabla({ titulo, children }) {
  return (
    <div className={envoltorioTabla}>
      <table className={tabla}>
        <caption className="sr-only">{titulo}</caption>
        <thead>
          <tr className={filaEncabezado}>
            <th scope="col" className={encabezado}>Evento</th>
            <th scope="col" className={encabezado}>Seccion</th>
            <th scope="col" className={encabezado}>Fecha</th>
            <th scope="col" className={encabezado}>Hora</th>
            <th scope="col" className={encabezado}>Autor</th>
            <th scope="col" className={encabezado}>Acciones</th>
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

// editable: un evento en la papelera no se puede editar. El formulario lee por
// GET /api/eventos/:id, que esconde la papelera, asi que primero hay que restaurarlo.
function Fila({ evento, acciones, editable, alTerminar }) {
  return (
    <tr className={fila}>
      <th scope="row" className={`${celda} text-left font-normal`}>
        <div className="flex gap-3">
          {evento.img ? (
            <img src={evento.img} alt="" loading="lazy" className={miniatura} />
          ) : (
            <span className={miniaturaVacia} />
          )}
          <span className="min-w-0 flex-1">
            <Link
              to={`${LISTA}/${evento._id}`}
              className="text-ink underline decoration-line underline-offset-4"
            >
              {evento.name}
            </Link>
            <span className="mt-1 line-clamp-1 text-small text-muted">{evento.lugar}</span>
          </span>
        </div>
      </th>
      <td className={celdaFirme}>
        {/* Los eventos viejos no tienen seccion hasta que se los edite */}
        {evento.section ? (
          <span className={etiquetaSeccion}>{evento.section}</span>
        ) : (
          <span className="text-muted">sin seccion</span>
        )}
      </td>
      <td className={celdaFirme}>
        <time dateTime={evento.fecha}>{fechaSoloDia(evento.fecha)}</time>
      </td>
      <td className={celdaFirme}>{horaSola(evento.fecha)}</td>
      <td className={celdaFirme}>{evento.autor?.name ?? evento.user?.name ?? SIN_AUTOR}</td>
      <td className={celdaAcciones}>
        <AccionesPost
          id={evento._id}
          acciones={acciones}
          alTerminar={alTerminar}
          textos={TEXTOS_ADMIN}
        >
          <Link to={`${LISTA}/${evento._id}`} className={botonSecundario}>
            Ver
          </Link>
          {editable && (
            <Link
              to={`${LISTA}/${evento._id}/editar`}
              state={{ desde: LISTA }}
              className={botonSecundario}
            >
              Editar
            </Link>
          )}
        </AccionesPost>
      </td>
    </tr>
  );
}

// "/admin/eventos". Los eventos de todos los autores, en filas y no en tarjetas: es una pantalla
// para administrar, no para leer. Tiene la misma forma que la de publicaciones, con las dos
// listas: los que se ven en el sitio y los que estan en la papelera.
export default function AdminEventos() {
  const mensajeDeError = useErrorProtegido(TEXTOS_ADMIN);
  const [estado, setEstado] = useState({ cargando: true, visibles: [], papelera: [], fallo: "" });
  // Cada accion cambia a que lista pertenece un evento, asi que se vuelve a pedir todo
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    // Cada evento trae a su autor adentro, en evento.autor: no hace falta pedir los usuarios
    Promise.all([call("/api/eventos"), call("/api/eventos/papelera/todas")])
      .then(([visibles, papelera]) => {
        if (!vigente) return;
        setEstado({ cargando: false, visibles, papelera, fallo: "" });
      })
      .catch((error) => {
        if (!vigente) return;
        const mensaje = mensajeDeError(error);
        if (mensaje !== null) setEstado({ cargando: false, visibles: [], papelera: [], fallo: mensaje });
      });
    return () => {
      vigente = false;
    };
  }, [intento, mensajeDeError]);

  const recargar = () => setIntento((n) => n + 1);
  const hayDatos = !estado.cargando && !estado.fallo;

  return (
    <section>
      <title>Administrar eventos | Encuentro Iglesia</title>
      <EncabezadoAdmin titulo="Eventos" seccion="eventos" />

      {estado.cargando && <p role="status" className="mt-8 text-small text-muted">Cargando eventos</p>}
      {estado.fallo && <p role="alert" className="mt-8 text-small text-red-700">{estado.fallo}</p>}

      {hayDatos && (
        <>
          <h2 className="mt-10 text-h2 tracking-tight">Visibles</h2>
          {estado.visibles.length === 0 ? (
            <p className="mt-4 text-small text-muted">No hay eventos visibles.</p>
          ) : (
            <Tabla titulo="Eventos visibles en el sitio">
              {estado.visibles.map((evento) => (
                <Fila
                  key={evento._id}
                  evento={evento}
                  acciones={ACCIONES_EVENTO_VISIBLE}
                  editable
                  alTerminar={recargar}
                />
              ))}
            </Tabla>
          )}

          <h2 className="mt-12 text-h2 tracking-tight">En la papelera</h2>
          <p className="mt-3 text-small text-muted">Estos eventos no se ven en el sitio.</p>
          {estado.papelera.length === 0 ? (
            <p className="mt-4 text-small text-muted">La papelera esta vacia.</p>
          ) : (
            <Tabla titulo="Eventos en la papelera">
              {estado.papelera.map((evento) => (
                <Fila
                  key={evento._id}
                  evento={evento}
                  acciones={ACCIONES_EVENTO_EN_PAPELERA}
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
