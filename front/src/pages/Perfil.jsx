import { useEffect, useState } from "react";
import { Link } from "react-router";
import { call } from "../services/api.service.js";
import { useSesion } from "../context/session.hooks.js";
import { TEXTOS_PERFIL, useErrorProtegido } from "../hooks/useErrorProtegido.js";
import { fechaSoloDia } from "../utils/fecha.js";
import EliminarCuenta from "../components/EliminarCuenta.jsx";
import { botonSecundario } from "../components/Campo.jsx";

// Vista del propio perfil, de solo lectura. El formulario vive en su propia pantalla, "<base>/editar".
// base: "/perfil" en el sitio publico y "/admin/perfil" dentro del backoffice. La misma pantalla
// sirve en los dos lugares, y asi un administrador no sale del panel para ver sus datos.
export default function Perfil({ base = "/perfil" }) {
  const sesion = useSesion();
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
  if (estado.fallo) {
    return (
      <section className="max-w-reading">
        <title>Mi perfil | Encuentro Iglesia</title>
        <h1 className="text-h1 tracking-tight">No se pudo cargar el perfil</h1>
        <p className="mt-3 text-small text-red-700">{estado.fallo}</p>
      </section>
    );
  }

  const { usuario } = estado;
  return (
    <section className="max-w-page">
      <title>Mi perfil | Encuentro Iglesia</title>

      {/* Los datos a la izquierda y las acciones arriba a la derecha, como en el backoffice */}
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-6">
        <div className="flex min-w-0 max-w-reading flex-wrap items-center gap-6">
          {usuario.photo ? (
            <img
              src={usuario.photo}
              alt=""
              fetchPriority="high"
              className="size-24 shrink-0 rounded-card border border-line object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex size-24 shrink-0 items-center justify-center rounded-card border border-line bg-surface text-h1 text-muted"
            >
              {usuario.name?.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-h1 tracking-tight break-words">{usuario.name}</h1>
            <p className="mt-2 text-small break-all text-muted">{usuario.email}</p>
            {usuario.creadoEn && (
              <p className="text-small text-muted">
                Miembro desde el <time dateTime={usuario.creadoEn}>{fechaSoloDia(usuario.creadoEn)}</time>
              </p>
            )}
          </div>
        </div>

        <div className="shrink-0">
          <EliminarCuenta id={usuario._id}>
            <Link to={`${base}/editar`} className={botonSecundario}>
              Editar perfil
            </Link>
          </EliminarCuenta>
        </div>
      </div>

      <div className="max-w-reading">
        {usuario.description ? (
          <p className="mt-10 whitespace-pre-line text-body text-ink">{usuario.description}</p>
        ) : (
          <p className="mt-10 text-small text-muted">Todavia no escribiste una descripcion.</p>
        )}
      </div>
    </section>
  );
}
