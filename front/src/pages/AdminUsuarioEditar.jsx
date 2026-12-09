import { Link, useLocation, useNavigate, useParams } from "react-router";
import { useSesion } from "../context/session.hooks.js";
import { TEXTOS_ADMIN } from "../hooks/useErrorProtegido.js";
import { useUsuarioAdmin } from "../hooks/useUsuarioAdmin.js";
import PerfilForm from "../components/PerfilForm.jsx";
import { enlaceTexto } from "../components/Campo.jsx";

const LISTA = "/admin/usuarios";

function Aviso({ titulo, children }) {
  return (
    <section className="max-w-reading">
      <title>{`${titulo} | Backoffice`}</title>
      <h1 className="text-h1 tracking-tight">{titulo}</h1>
      {children}
      <p className="mt-6 text-small">
        <Link to={LISTA} className={enlaceTexto}>
          Volver a los usuarios
        </Link>
      </p>
    </section>
  );
}

// "/admin/usuarios/:id/editar". El administrador edita el perfil de otra cuenta: nombre, foto y
// descripcion, que es todo lo que acepta PUT /api/users/:id. El email y la contrasena no se
// tocan desde aca, asi un administrador no puede apropiarse de una cuenta ajena. El rol se
// cambia en su propio endpoint, desde la lista o el detalle.
export default function AdminUsuarioEditar() {
  const { id } = useParams();
  const sesion = useSesion();
  const navigate = useNavigate();
  const location = useLocation();
  const { usuario, cargando, fallo } = useUsuarioAdmin(id);

  if (cargando) return <p className="text-small text-muted">Cargando cuenta</p>;
  if (!usuario) {
    return (
      <Aviso titulo="La cuenta no existe">
        {fallo && <p className="mt-3 text-small text-red-700">{fallo}</p>}
      </Aviso>
    );
  }
  // El backend responde 404 sobre una cuenta dada de baja: no se llena un formulario que no se puede guardar
  if (usuario.eliminado) {
    return (
      <Aviso titulo="No se puede editar esta cuenta">
        <p className="mt-3 text-small text-muted">
          Esta cuenta esta dada de baja. Para poder editarla, primero hay que reactivarla.
        </p>
      </Aviso>
    );
  }

  return (
    <section className="max-w-reading">
      <title>{`Editar ${usuario.name} | Backoffice`}</title>
      <p className="text-small">
        <Link to={`${LISTA}/${usuario._id}`} className={enlaceTexto}>
          Volver a la cuenta
        </Link>
      </p>
      <h1 className="mt-8 text-h1 tracking-tight">Editar cuenta</h1>
      <p className="mt-3 text-small break-all text-muted">{usuario.email}</p>
      <PerfilForm
        key={usuario._id}
        cancelarA={location.state?.desde ?? `${LISTA}/${usuario._id}`}
        usuario={usuario}
        esMiPerfil={usuario._id === sesion.id}
        textos={TEXTOS_ADMIN}
        alGuardar={() => navigate(LISTA)}
      />
    </section>
  );
}
