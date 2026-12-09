import { Link, useLocation, useNavigate, useParams } from "react-router";
import { call } from "../services/api.service.js";
import { useSesion } from "../context/session.hooks.js";
import { useEvento } from "../hooks/useEvento.js";
import { enlaceTexto } from "../components/Campo.jsx";
import EventoForm from "../components/EventoForm.jsx";
import { eventoAFormulario } from "../schemas/evento.schema.js";

function Aviso({ titulo, volverA, textoVolver, children }) {
  return (
    <section className="max-w-reading">
      <title>{`${titulo} | Encuentro Iglesia`}</title>
      <h1 className="text-h1 tracking-tight">{titulo}</h1>
      {children}
      <p className="mt-6 text-small">
        <Link to={volverA} className={enlaceTexto}>
          {textoVolver}
        </Link>
      </p>
    </section>
  );
}

// Carga el evento, llena el formulario y manda PUT. La misma pantalla sirve en
// "/panel/eventos/editar/:id" para el autor y en "/admin/eventos/:id/editar" para el
// administrador: volverA dice a que lista se vuelve al terminar.
export default function EventoEditar({ volverA = "/panel/eventos", textoVolver = "Volver a mis eventos" }) {
  const { id } = useParams();
  const sesion = useSesion();
  const navigate = useNavigate();
  const location = useLocation();
  const { evento, cargando, fallo, noExiste } = useEvento(id);

  // Imagen vacia: se manda "" para que el backend la borre, igual que en las publicaciones
  async function guardar(datos) {
    await call(`/api/eventos/${id}`, "PUT", { ...datos, img: datos.img ?? "" });
    navigate(volverA);
  }

  if (cargando) return <p className="text-small text-muted">Cargando evento</p>;
  // Quien abrio el editor deja de donde viene en location.state.desde, asi Cancelar devuelve a
  // esa misma pantalla. Si no viene, cae en volverA, que siempre es una ruta de este mismo panel:
  // asi Cancelar nunca saca al usuario de donde estaba trabajando.
  const cancelarA = location.state?.desde ?? volverA;
  const volver = { volverA, textoVolver };
  if (noExiste) return <Aviso titulo="El evento no existe" {...volver} />;
  if (fallo) {
    return (
      <Aviso titulo="No se pudo cargar el evento" {...volver}>
        <p className="mt-3 text-small text-red-700">{fallo}</p>
      </Aviso>
    );
  }
  // El backend tambien lo controla con esDuenoOAdmin: pasa el autor o un administrador.
  // Esto evita llenar un formulario que no se puede guardar.
  if (String(evento.userId) !== sesion.id && sesion.rol !== "admin") {
    return (
      <Aviso titulo="No podes editar este evento" {...volver}>
        <p className="mt-3 text-small text-red-700">Solo el autor puede modificar este evento</p>
      </Aviso>
    );
  }

  return (
    <section className="max-w-reading">
      <title>Editar evento | Encuentro Iglesia</title>
      <h1 className="text-h1 tracking-tight">Editar evento</h1>
      <p className="mt-3 text-small text-muted">{evento.name}</p>
      <EventoForm
        key={id}
        cancelarA={cancelarA}
        valores={eventoAFormulario(evento)}
        enviar={guardar}
        textoBoton="Guardar cambios"
        textoEnviando="Guardando"
      />
    </section>
  );
}
