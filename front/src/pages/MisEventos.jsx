import { useEffect, useState } from "react";
import { Link } from "react-router";
import { call } from "../services/api.service.js";
import { useSesion } from "../context/session.hooks.js";
import { TEXTOS_EVENTO, useErrorProtegido } from "../hooks/useErrorProtegido.js";
import EventoCard from "../components/EventoCard.jsx";
import { botonPrincipal, botonSecundario } from "../components/Campo.jsx";
import AccionesPost, { celdaFicha, grillaFichas } from "../components/AccionesPost.jsx";

// Igual que las publicaciones: el boton manda a la papelera, que se puede deshacer, y el
// borrado definitivo vive en la papelera. Asi nadie pierde un evento de un solo click
const ACCIONES = [
  {
    clave: "papelera",
    etiqueta: "A la papelera",
    pedido: (id) => call(`/api/eventos/${id}`, "PATCH", { eliminado: true }),
    confirmacion: {
      pregunta: "Enviar este evento a la papelera?",
      detalle: "Deja de verse en el sitio. Lo podes restaurar desde tu papelera.",
      boton: "Si, enviar a la papelera",
    },
  },
];

// "/panel/eventos". Los eventos del usuario de la sesion.
export default function MisEventos() {
  const sesion = useSesion();
  const mensajeDeError = useErrorProtegido(TEXTOS_EVENTO);
  const [estado, setEstado] = useState({ cargando: true, eventos: [], fallo: "" });

  useEffect(() => {
    let vigente = true;
    call(`/api/users/${sesion.id}/eventos`)
      .then((eventos) => vigente && setEstado({ cargando: false, eventos, fallo: "" }))
      .catch((error) => {
        if (!vigente) return;
        const mensaje = mensajeDeError(error);
        if (mensaje !== null) setEstado({ cargando: false, eventos: [], fallo: mensaje });
      });
    return () => {
      vigente = false;
    };
  }, [sesion.id, mensajeDeError]);

  // Saca el evento de la lista sin volver a pedir todo
  function quitar(id) {
    setEstado((anterior) => ({ ...anterior, eventos: anterior.eventos.filter((e) => e._id !== id) }));
  }

  return (
    <section>
      <title>Mis eventos | Encuentro Iglesia</title>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-h1 tracking-tight">Mis eventos</h1>
        <div className="flex flex-wrap gap-3">
          <Link to="/panel" className={botonSecundario}>
            Volver a mis publicaciones
          </Link>
          <Link to="/panel/eventos/papelera" className={botonSecundario}>
            Papelera
          </Link>
          <Link to="/panel/eventos/nuevo" className={botonPrincipal}>
            Nuevo evento
          </Link>
        </div>
      </div>

      {estado.cargando && <p className="mt-8 text-small text-muted">Cargando eventos</p>}
      {estado.fallo && <p className="mt-8 text-small text-red-700">{estado.fallo}</p>}
      {!estado.cargando && !estado.fallo && estado.eventos.length === 0 && (
        <p className="mt-8 text-body text-ink">Todavia no creaste ningun evento.</p>
      )}

      {estado.eventos.length > 0 && (
        <ul className={grillaFichas}>
          {estado.eventos.map((evento) => (
            <li key={evento._id} className={celdaFicha}>
              <EventoCard evento={evento} />
              <AccionesPost id={evento._id} acciones={ACCIONES} alTerminar={quitar} textos={TEXTOS_EVENTO}>
                <Link
                  to={`/panel/eventos/editar/${evento._id}`}
                  state={{ desde: "/panel/eventos" }}
                  className={botonSecundario}
                >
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
