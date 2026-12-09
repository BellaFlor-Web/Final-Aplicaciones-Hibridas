import { useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { useSesion } from "../context/session.hooks.js";
import Avatar from "./Avatar.jsx";
import PerfilModal from "./PerfilModal.jsx";

const activo = "text-accent";
const quieto = "text-muted hover:text-ink";
const enlace = ({ isActive }) => (isActive ? activo : quieto);

export default function Layout() {
  const sesion = useSesion();
  const { pathname } = useLocation();
  // Publicaciones es la portada, pero tambien la portada filtrada por seccion y el detalle de
  // una publicacion: las tres son el mismo lugar del sitio, asi que el enlace se marca en las
  // tres. Con NavLink solo no se puede: `to="/"` con `end` no marcaria /seccion/, y sin `end`
  // marcaria toda la web.
  const enPublicaciones =
    pathname === "/" || pathname.startsWith("/seccion/") || pathname.startsWith("/posts/");
  const [perfilAbierto, setPerfilAbierto] = useState(false);
  // El modal del perfil se ubica debajo de este boton, asi que necesita su posicion
  const avatar = useRef(null);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Enlace para saltar la navegacion con el teclado. Solo se ve cuando tiene el foco */}
      <a
        href="#contenido"
        className="sr-only rounded-btn border border-line bg-bg px-4 py-2 text-small text-accent focus:not-sr-only focus:absolute focus:left-6 focus:top-4"
      >
        Saltar al contenido
      </a>
      <header className="border-b border-line">
        <nav className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-4">
          <Link to="/" className="shrink-0 whitespace-nowrap text-h3 tracking-tight text-ink">
            Encuentro Iglesia
          </Link>

          {/* Los dos tipos de contenido del sitio. Las secciones no estan aca: son un filtro
              de las publicaciones, y viven en el select de esa pantalla. En telefono bajan a
              otra linea en vez de cortarse */}
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-small">
            <li>
              <NavLink to="/" className={enPublicaciones ? activo : quieto}>
                Publicaciones
              </NavLink>
            </li>
            <li><NavLink to="/eventos" className={enlace}>Eventos</NavLink></li>
          </ul>

          <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-small">
            {sesion ? (
              <>
                <li><NavLink to="/panel" className={enlace}>Mi panel</NavLink></li>
                {sesion.rol === "admin" && (
                  <li><NavLink to="/admin" className={enlace}>Administracion</NavLink></li>
                )}
                {/* El avatar va ultimo, y el modal se abre justo debajo */}
                <li className="flex items-center">
                  <button
                    ref={avatar}
                    type="button"
                    onClick={() => setPerfilAbierto(true)}
                    aria-haspopup="dialog"
                    aria-expanded={perfilAbierto}
                    aria-label={`Mi perfil, ${sesion.name}`}
                    title="Mi perfil"
                    className="block rounded-full transition hover:brightness-110"
                  >
                    <Avatar nombre={sesion.name} foto={sesion.photo} />
                  </button>
                </li>
              </>
            ) : (
              <>
                <li><NavLink to="/login" className={enlace}>Ingresar</NavLink></li>
                <li><NavLink to="/registro" className={enlace}>Registrarse</NavLink></li>
              </>
            )}
          </ul>
        </nav>
      </header>

      {/* Columna flex para que una pantalla pueda pedir todo el alto con flex-1, como hace
          Login para centrarse. Con main en block no alcanzaba: el alto del main lo decide el
          flex del padre, asi que un height:100% adentro no se resuelve y queda en auto. */}
      <main id="contenido" tabIndex={-1} className="mx-auto flex w-full max-w-page flex-1 flex-col px-6 py-12 outline-none">
        <Outlet />
      </main>

      {sesion && (
        <PerfilModal abierto={perfilAbierto} alCerrar={() => setPerfilAbierto(false)} ancla={avatar} />
      )}

      <footer className="bg-inv-bg text-inv-ink">
        <div className="mx-auto max-w-page px-6 py-12 text-small">
          <p>Encuentro Iglesia</p>
          <p className="mt-2 text-inv-muted">
            TP2 Aplicaciones Hibridas.
          </p>
        </div>
      </footer>
    </div>
  );
}
