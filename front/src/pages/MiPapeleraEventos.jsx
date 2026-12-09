import { useEffect, useState } from "react";
import { Link } from "react-router";
import { call } from "../services/api.service.js";
import { TEXTOS_EVENTO, useErrorProtegido } from "../hooks/useErrorProtegido.js";
import EventoCard from "../components/EventoCard.jsx";
import { botonSecundario } from "../components/Campo.jsx";
import AccionesPost, { celdaFicha, grillaFichas } from "../components/AccionesPost.jsx";

// Las mismas dos acciones que la papelera de publicaciones. Restaurar no pide confirmacion
// porque se puede deshacer; eliminar definitivamente si, porque no.
const ACCIONES = [
  {
    clave: "restaurar",
    etiqueta: "Restaurar",
    pedido: (id) => call(`/api/eventos/${id}`, "PATCH", { eliminado: false }),
  },
  {
    clave: "eliminar",
    etiqueta: "Eliminar definitivamente",
    pedido: (id) => call(`/api/eventos/${id}`, "DELETE"),
    confirmacion: {
      pregunta: "Eliminar este evento para siempre?",
      detalle: "Se borra de la base. Esta accion no se puede deshacer.",
      boton: "Si, eliminar definitivamente",
    },
  },
];

// "/panel/eventos/papelera". Los eventos del usuario de la sesion que estan en la papelera.
// El backend saca el usuario del token, asi que el pedido no lleva id.
export default function MiPapeleraEventos() {
  const mensajeDeError = useErrorProtegido(TEXTOS_EVENTO);
  const [estado, setEstado] = useState({ cargando: true, eventos: [], fallo: "" });

  useEffect(() => {
    let vigente = true;
    call("/api/eventos/papelera")
      .then((eventos) => vigente && setEstado({ cargando: false, eventos, fallo: "" }))
      .catch((error) => {
        if (!vigente) return;
        const mensaje = mensajeDeError(error);
        if (mensaje !== null) setEstado({ cargando: false, eventos: [], fallo: mensaje });
      });
    return () => {
      vigente = false;
    };
  }, [mensajeDeError]);

  // Restaurar y eliminar sacan el evento de la papelera: se quita de la lista sin recargar
  function quitar(id) {
    setEstado((anterior) => ({ ...anterior, eventos: anterior.eventos.filter((e) => e._id !== id) }));
  }

  return (
    <section>
      <title>Papelera de eventos | Encuentro Iglesia</title>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-h1 tracking-tight">Papelera de eventos</h1>
          <p className="mt-3 text-small text-muted">Estos eventos no se ven en el sitio.</p>
        </div>
        <Link to="/panel/eventos" className={botonSecundario}>
          Volver a mis eventos
        </Link>
      </div>

      {estado.cargando && <p className="mt-8 text-small text-muted">Cargando la papelera</p>}
      {estado.fallo && <p className="mt-8 text-small text-red-700">{estado.fallo}</p>}
      {!estado.cargando && !estado.fallo && estado.eventos.length === 0 && (
        <p className="mt-8 text-body text-ink">La papelera esta vacia.</p>
      )}

      {estado.eventos.length > 0 && (
        <ul className={grillaFichas}>
          {estado.eventos.map((evento) => (
            <li key={evento._id} className={celdaFicha}>
              {/* Sin enlace: la lectura publica de un evento en la papelera responde 404 */}
              <EventoCard evento={evento} enlace={false} />
              <AccionesPost
                id={evento._id}
                acciones={ACCIONES}
                alTerminar={quitar}
                textos={TEXTOS_EVENTO}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
