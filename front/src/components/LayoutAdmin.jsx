import { useRef, useState } from "react";
import { Link, NavLink, Outlet } from "react-router";
import { useSesion } from "../context/session.hooks.js";
import Avatar from "./Avatar.jsx";
import PerfilModal from "./PerfilModal.jsx";

// Cada seccion del backoffice en una fila: a donde va, como se llama y los trazos de su icono.
// El icono se dibuja con `currentColor`, asi toma solo el color del estado activo.
// El boton de alta no esta aca: vive al lado del titulo de cada lista, en EncabezadoAdmin.jsx.
const SECCIONES = [
  {
    to: "/admin/publicaciones",
    texto: "Publicaciones",
    trazos: ["M4 5h12", "M4 10h12", "M4 15h7"],
  },
  {
    to: "/admin/eventos",
    texto: "Eventos",
    trazos: ["M3.5 5.5h13v11h-13z", "M3.5 9h13", "M7 3.5v3", "M13 3.5v3"],
  },
  {
    to: "/admin/usuarios",
    texto: "Usuarios",
    trazos: [
      "M8 9.5a2.75 2.75 0 100-5.5 2.75 2.75 0 000 5.5z",
      "M3 16.5c0-2.5 2.2-4.5 5-4.5s5 2 5 4.5",
      "M13.4 4.4a2.6 2.6 0 010 5",
      "M14.4 12.2c1.6.6 2.6 2 2.6 4.3",
    ],
  },
];

const enlaceLateral = ({ isActive }) =>
  [
    "flex items-center gap-3 rounded-btn px-3 py-2 text-small transition-colors duration-150",
    isActive ? "bg-accent text-accent-ink" : "text-inv-muted hover:bg-inv-surface hover:text-inv-ink",
  ].join(" ");

const enlaceBarra = "text-muted transition-colors duration-150 hover:text-ink";

function Icono({ trazos }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {trazos.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

// Marco del backoffice: barra lateral oscura y area de contenido clara. Vive fuera del Layout
// publico para que entrar aca se note. El guarda de administrador esta en la ruta, con
// RutaProtegida soloAdmin, asi que cuando esto se dibuja ya hay sesion.
export default function LayoutAdmin() {
  const sesion = useSesion();
  const [perfilAbierto, setPerfilAbierto] = useState(false);
  // El panel del perfil se ubica debajo de este boton, asi que necesita su posicion
  const avatar = useRef(null);

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Enlace para saltar la navegacion con el teclado. Solo se ve cuando tiene el foco */}
      <a
        href="#contenido"
        className="sr-only rounded-btn border border-line bg-bg px-4 py-2 text-small text-accent focus:not-sr-only focus:absolute focus:left-6 focus:top-4"
      >
        Saltar al contenido
      </a>

      {/* En telefono la barra lateral se acuesta arriba del contenido, con las mismas pastillas */}
      <aside className="bg-inv-bg px-4 py-4 md:w-64 md:shrink-0 md:px-5 md:py-8">
        <div className="flex h-full flex-col gap-4 md:gap-8">
          <Link
            to="/"
            className="shrink-0 text-h3 tracking-tight text-inv-ink"
            title="Volver al sitio publico"
          >
            Encuentro Iglesia
          </Link>

          <nav aria-label="Administracion">
            <ul className="flex flex-wrap gap-1 md:flex-col md:gap-1">
              {SECCIONES.map((seccion) => (
                <li key={seccion.to}>
                  <NavLink to={seccion.to} className={enlaceLateral}>
                    <Icono trazos={seccion.trazos} />
                    {seccion.texto}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <p className="mt-auto hidden text-label text-inv-muted md:block">
            Sesion de {sesion.name}
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-line">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-4 text-small">
            <p className="text-muted">BackOffice</p>
            <ul className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <li><Link to="/" className={enlaceBarra}>Ver el sitio</Link></li>
              {/* El avatar va ultimo, y el panel del perfil se abre justo debajo */}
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
            </ul>
          </div>
        </header>

        <PerfilModal
          abierto={perfilAbierto}
          alCerrar={() => setPerfilAbierto(false)}
          ancla={avatar}
          base="/admin/perfil"
        />

        <main id="contenido" tabIndex={-1} className="w-full max-w-page flex-1 px-6 py-10 outline-none">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
