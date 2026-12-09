import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { call } from "../services/api.service.js";
import { TEXTOS_PERFIL, useErrorProtegido } from "../hooks/useErrorProtegido.js";
import { fechaSoloDia } from "../utils/fecha.js";
import { botonSecundario } from "./Campo.jsx";
import EliminarCuenta from "./EliminarCuenta.jsx";

// Los datos del propio perfil en una ventana sobre la pagina, sin cambiar de pantalla.
// Lo abre el avatar de la nav del sitio publico, y se despliega justo debajo de el, no en el
// medio de la pagina. Editar sigue siendo una pantalla aparte.
// Usa <dialog> nativo abierto con showModal: el navegador se encarga del foco, de Escape y de
// cerrar al hacer click afuera. El fondo se deja transparente para que no tape la pagina: se
// comporta como un desplegable y conserva lo que un modal hace bien.
// ancla: la referencia al boton del avatar, de donde sale la posicion.
// base: "/perfil" en el sitio publico y "/admin/perfil" dentro del backoffice. De ahi sale a
// donde lleva Editar, para que un administrador no termine fuera de su panel.
export default function PerfilModal({ abierto, alCerrar, ancla, base = "/perfil" }) {
  const dialogo = useRef(null);
  const mensajeDeError = useErrorProtegido(TEXTOS_PERFIL);
  const [estado, setEstado] = useState({ usuario: null, fallo: "" });

  // Pega el panel debajo del avatar, alineado con su borde derecho. Se escribe en el DOM y no
  // en el estado: es la posicion de otro elemento, no un dato de esta pantalla.
  const ubicar = useCallback(() => {
    const el = dialogo.current;
    const boton = ancla?.current;
    if (!el || !boton) return;
    const caja = boton.getBoundingClientRect();
    el.style.top = `${caja.bottom + 8}px`;
    el.style.right = `${Math.max(16, window.innerWidth - caja.right)}px`;
  }, [ancla]);

  useEffect(() => {
    const el = dialogo.current;
    if (!el) return;
    if (!abierto) {
      if (el.open) el.close();
      return;
    }
    // Ubicar antes de mostrar, para que no aparezca un instante en otro lugar
    ubicar();
    if (!el.open) el.showModal();
    // Si la pagina se mueve o cambia de tamano, el panel sigue al avatar
    window.addEventListener("scroll", ubicar, true);
    window.addEventListener("resize", ubicar);
    return () => {
      window.removeEventListener("scroll", ubicar, true);
      window.removeEventListener("resize", ubicar);
    };
  }, [abierto, ubicar]);

  // Los datos se piden al abrir, no en cada pagina del sitio. Al reabrir no se borra lo que ya
  // habia: se muestra mientras llega lo nuevo, asi no parpadea un "Cargando" cada vez.
  useEffect(() => {
    if (!abierto) return;
    let vigente = true;
    call("/api/auth/yo")
      .then((usuario) => vigente && setEstado({ usuario, fallo: "" }))
      .catch((error) => {
        if (!vigente) return;
        const mensaje = mensajeDeError(error);
        if (mensaje !== null) setEstado({ usuario: null, fallo: mensaje });
      });
    return () => {
      vigente = false;
    };
  }, [abierto, mensajeDeError]);

  const { usuario } = estado;
  const cargando = !usuario && !estado.fallo;

  return (
    <dialog
      ref={dialogo}
      // Escape y el boton de cerrar disparan close: asi el estado de afuera se entera
      onClose={alCerrar}
      // Un click en el fondo cierra. El target es el dialogo solo cuando se aprieta afuera del panel
      onClick={(evento) => evento.target === dialogo.current && alCerrar()}
      aria-labelledby="perfil-modal-titulo"
      // fixed con top y right puestos a mano, y bottom/left en auto para anular el inset del
      // dialog nativo. Sin eso el panel se estira de arriba abajo en vez de quedar bajo el avatar.
      className="fixed bottom-auto left-auto m-0 w-[min(22rem,calc(100vw-2rem))] rounded-card border border-line bg-bg p-6 text-ink shadow-lg backdrop:bg-transparent"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id="perfil-modal-titulo" className="text-h2 tracking-tight">
          Mi perfil
        </h2>
        <button type="button" onClick={alCerrar} className={botonSecundario}>
          Cerrar
        </button>
      </div>

      {cargando && <p className="mt-6 text-small text-muted">Cargando perfil</p>}
      {estado.fallo && <p role="alert" className="mt-6 text-small text-red-700">{estado.fallo}</p>}

      {usuario && (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            {usuario.photo ? (
              <img
                src={usuario.photo}
                alt=""
                className="size-16 shrink-0 rounded-card border border-line object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex size-16 shrink-0 items-center justify-center rounded-card border border-line bg-surface text-h2 text-muted"
              >
                {usuario.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-h3 tracking-tight break-words">{usuario.name}</p>
              <p className="text-small break-all text-muted">{usuario.email}</p>
              {usuario.creadoEn && (
                <p className="text-small text-muted">
                  Miembro desde el <time dateTime={usuario.creadoEn}>{fechaSoloDia(usuario.creadoEn)}</time>
                </p>
              )}
            </div>
          </div>

          {usuario.description ? (
            <p className="mt-6 whitespace-pre-line text-body text-ink">{usuario.description}</p>
          ) : (
            <p className="mt-6 text-small text-muted">Todavia no escribiste una descripcion.</p>
          )}

          <div className="mt-6">
            <EliminarCuenta id={usuario._id}>
              {/* Editar es una pantalla aparte: al ir ahi, el modal se cierra */}
              <Link to={`${base}/editar`} onClick={alCerrar} className={botonSecundario}>
                Editar perfil
              </Link>
            </EliminarCuenta>
          </div>

          {/* Cerrar sesion va separado: no es una accion sobre el perfil sino sobre la sesion.
              "/salir" borra la sesion y vuelve al inicio, asi que el panel se va con la pagina */}
          <div className="mt-4 border-t border-line pt-4">
            <Link to="/salir" onClick={alCerrar} className={botonSecundario}>
              Cerrar sesion
            </Link>
          </div>
        </>
      )}
    </dialog>
  );
}
