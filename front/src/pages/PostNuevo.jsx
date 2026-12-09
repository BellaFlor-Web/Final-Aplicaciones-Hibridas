import { useNavigate } from "react-router";
import { call } from "../services/api.service.js";
import { useSesion } from "../context/session.hooks.js";
import PostForm from "../components/PostForm.jsx";

// "/panel/nuevo". Crea una publicacion a nombre del usuario de la sesion.
// La misma pantalla sirve en "/admin/publicaciones/nueva" para el administrador: volverA dice
// a que lista se vuelve al terminar y a donde lleva Cancelar, igual que en PostEditar. Un
// destino escrito fijo aca sacaba al administrador de su panel.
export default function PostNuevo({ volverA = "/panel" }) {
  const sesion = useSesion();
  const navigate = useNavigate();

  async function crear(datos) {
    // El autor no se manda: el backend lo saca del token
    await call("/api/posts", "POST", datos);
    navigate(volverA);
  }

  return (
    <section className="max-w-reading">
      <title>Nueva publicacion | Encuentro Iglesia</title>
      <h1 className="text-h1 tracking-tight">Nueva publicacion</h1>
      <p className="mt-3 text-small text-muted">Se publica a nombre de {sesion.name}.</p>
      <PostForm
        cancelarA={volverA}
        valores={{ section: "general" }}
        enviar={crear}
        textoBoton="Publicar"
        textoEnviando="Publicando"
      />
    </section>
  );
}
