import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { call } from "../services/api.service.js";
import { useSesion } from "../context/session.hooks.js";
import { TEXTOS_PERFIL, useErrorProtegido } from "../hooks/useErrorProtegido.js";
import PerfilForm from "../components/PerfilForm.jsx";
import { enlaceTexto } from "../components/Campo.jsx";

// "<base>/editar". El formulario del propio perfil: nombre, foto y descripcion, que es todo lo
// que acepta PUT /api/users/:id. El email y la contrasena no se cambian desde el sitio.
// base: "/perfil" en el sitio publico y "/admin/perfil" dentro del backoffice.
export default function PerfilEditar({ base = "/perfil" }) {
  const sesion = useSesion();
  const navigate = useNavigate();
  const mensajeDeError = useErrorProtegido(TEXTOS_PERFIL);
  const [estado, setEstado] = useState({ cargando: true, usuario: null, fallo: "" });

  useEffect(() => {
    let vigente = true;
    call("/api/auth/yo")
      .then((usuario) => vigente && setEstado({ cargando: false, usuario, fallo: "" }))
      .catch((error) => {
        if (!vigente) return;
        const mensaje = mensajeDeError(error);
        if (mensaje !== null) setEstado({ cargando: false, usuario: null, fallo: mensaje });
      });
    return () => {
      vigente = false;
    };
  }, [sesion.id, mensajeDeError]);

  if (estado.cargando) return <p className="text-small text-muted">Cargando perfil</p>;

  const volver = (
    <p className="text-small">
      <Link to={base} className={enlaceTexto}>
        Volver a mi perfil
      </Link>
    </p>
  );

  if (!estado.usuario) {
    return (
      <section className="max-w-reading">
        <title>Editar mi perfil | Encuentro Iglesia</title>
        <h1 className="text-h1 tracking-tight">No se pudo cargar el perfil</h1>
        <p className="mt-3 text-small text-red-700">{estado.fallo}</p>
        <div className="mt-6">{volver}</div>
      </section>
    );
  }

  return (
    <section className="max-w-reading">
      <title>Editar mi perfil | Encuentro Iglesia</title>
      {volver}
      <h1 className="mt-8 text-h1 tracking-tight">Editar mi perfil</h1>
      <PerfilForm
        key={estado.usuario._id}
        usuario={estado.usuario}
        esMiPerfil
        cancelarA={base}
        alGuardar={() => navigate(base)}
      />
    </section>
  );
}
