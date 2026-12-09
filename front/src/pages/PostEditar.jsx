import { Link, useLocation, useNavigate, useParams } from "react-router";
import { call } from "../services/api.service.js";
import { useSesion } from "../context/session.hooks.js";
import { usePost } from "../hooks/usePost.js";
import { enlaceTexto } from "../components/Campo.jsx";
import PostForm from "../components/PostForm.jsx";
import { postAFormulario } from "../schemas/post.schema.js";

function Aviso({ titulo, volverA, textoVolver, children }) {
  return (
    <section className="max-w-reading">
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

// Carga la publicacion, llena el formulario y manda PUT. La misma pantalla sirve en
// "/panel/editar/:id" para el autor y en "/admin/publicaciones/:id/editar" para el administrador:
// volverA dice a que lista se vuelve al terminar.
export default function PostEditar({ volverA = "/panel", textoVolver = "Volver a mis publicaciones" }) {
  const { id } = useParams();
  const sesion = useSesion();
  const navigate = useNavigate();
  const location = useLocation();
  const { post, cargando, fallo, noExiste } = usePost(id);

  // El formulario deja un campo opcional vacio como undefined. Al editar se manda "" para que
  // el backend lo borre con $unset. Si quedara undefined, JSON lo omite y el valor viejo sigue.
  async function guardar(datos) {
    const cambios = { ...datos, link: datos.link ?? "", img: datos.img ?? "" };
    await call(`/api/posts/${id}`, "PUT", cambios);
    navigate(volverA);
  }

  if (cargando) return <p className="text-small text-muted">Cargando publicacion</p>;
  // Quien abrio el editor deja de donde viene en location.state.desde, asi Cancelar devuelve a
  // esa misma pantalla. Si no viene, cae en volverA, que siempre es una ruta de este mismo panel:
  // asi Cancelar nunca saca al usuario de donde estaba trabajando.
  const cancelarA = location.state?.desde ?? volverA;
  const volver = { volverA, textoVolver };
  if (noExiste) return <Aviso titulo="La publicacion no existe" {...volver} />;
  if (fallo) {
    return (
      <Aviso titulo="No se pudo cargar la publicacion" {...volver}>
        <p className="mt-3 text-small text-red-700">{fallo}</p>
      </Aviso>
    );
  }
  // El backend tambien lo controla con esDuenoOAdmin: pasa el autor o un administrador.
  // Esto evita llenar un formulario que no se puede guardar.
  if (String(post.userId) !== sesion.id && sesion.rol !== "admin") {
    return (
      <Aviso titulo="No podes editar esta publicacion" {...volver}>
        <p className="mt-3 text-small text-red-700">Solo el autor puede modificar esta publicacion</p>
      </Aviso>
    );
  }

  return (
    <section className="max-w-reading">
      <title>Editar publicacion | Encuentro Iglesia</title>
      <h1 className="text-h1 tracking-tight">Editar publicacion</h1>
      <p className="mt-3 text-small text-muted">{post.name}</p>
      <PostForm
        key={id}
        cancelarA={cancelarA}
        valores={postAFormulario(post)}
        enviar={guardar}
        textoBoton="Guardar cambios"
        textoEnviando="Guardando"
      />
    </section>
  );
}
