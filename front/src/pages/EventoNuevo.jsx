import { useNavigate } from "react-router";
import { call } from "../services/api.service.js";
import { useSesion } from "../context/session.hooks.js";
import EventoForm from "../components/EventoForm.jsx";

// "/panel/eventos/nuevo". Crea un evento a nombre del usuario de la sesion.
// La misma pantalla sirve en "/admin/eventos/nuevo" para el administrador: volverA dice a que
// lista se vuelve al terminar y a donde lleva Cancelar.
export default function EventoNuevo({ volverA = "/panel/eventos" }) {
  const sesion = useSesion();
  const navigate = useNavigate();

  async function crear(datos) {
    // El autor no se manda: el backend lo saca del token
    await call("/api/eventos", "POST", datos);
    navigate(volverA);
  }

  return (
    <section className="max-w-reading">
      <title>Nuevo evento | Encuentro Iglesia</title>
      <h1 className="text-h1 tracking-tight">Nuevo evento</h1>
      <p className="mt-3 text-small text-muted">Se publica a nombre de {sesion.name}.</p>
      <EventoForm enviar={crear} textoBoton="Crear evento" textoEnviando="Creando" cancelarA={volverA} />
    </section>
  );
}
