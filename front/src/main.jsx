import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Link, Navigate } from "react-router";
import { RouterProvider } from "react-router/dom";
import "./index.css";
import { SessionProvider } from "./context/session.context.jsx";
import Layout from "./components/Layout.jsx";
import RutaProtegida from "./components/RutaProtegida.jsx";
import App from "./App.jsx";
import Login from "./pages/Login.jsx";
import Registro from "./pages/Registro.jsx";
import Salir from "./pages/Salir.jsx";
import MisPublicaciones from "./pages/MisPublicaciones.jsx";
import PostDetalle from "./pages/PostDetalle.jsx";
import PostNuevo from "./pages/PostNuevo.jsx";
import PostEditar from "./pages/PostEditar.jsx";
import MiPapelera from "./pages/MiPapelera.jsx";
import MiPapeleraEventos from "./pages/MiPapeleraEventos.jsx";
import Eventos from "./pages/Eventos.jsx";
import EventoDetalle from "./pages/EventoDetalle.jsx";
import MisEventos from "./pages/MisEventos.jsx";
import EventoNuevo from "./pages/EventoNuevo.jsx";
import EventoEditar from "./pages/EventoEditar.jsx";
import Perfil from "./pages/Perfil.jsx";
import PerfilEditar from "./pages/PerfilEditar.jsx";
import LayoutAdmin from "./components/LayoutAdmin.jsx";
import AdminPublicaciones from "./pages/AdminPublicaciones.jsx";
import AdminEventos from "./pages/AdminEventos.jsx";
import AdminUsuarios from "./pages/AdminUsuarios.jsx";
import AdminPostDetalle from "./pages/AdminPostDetalle.jsx";
import AdminEventoDetalle from "./pages/AdminEventoDetalle.jsx";
import AdminUsuarioDetalle from "./pages/AdminUsuarioDetalle.jsx";
import AdminUsuarioEditar from "./pages/AdminUsuarioEditar.jsx";
import UsuarioNuevo from "./pages/UsuarioNuevo.jsx";

// El router tiene que saber que el sitio cuelga de un subdirectorio, o buscaria
// /admin/usuarios en vez de /Final-Aplicaciones-Hibridas/admin/usuarios y no encontraria
// ninguna ruta. BASE_URL la pone Vite: es "/" en desarrollo y la base de arriba al compilar,
// asi una misma aplicacion funciona en los dos lados. Se le saca la barra final porque
// react-router espera el prefijo sin ella.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <App /> },
      { path: "seccion/:section", element: <App /> },
      { path: "posts/:id", element: <PostDetalle /> },
      { path: "eventos", element: <Eventos /> },
      { path: "eventos/:id", element: <EventoDetalle /> },
      { path: "login", element: <Login /> },
      { path: "registro", element: <Registro /> },
      { path: "salir", element: <Salir /> },
      { path: "panel", element: <RutaProtegida element={<MisPublicaciones />} /> },
      { path: "panel/nuevo", element: <RutaProtegida element={<PostNuevo />} /> },
      { path: "panel/editar/:id", element: <RutaProtegida element={<PostEditar />} /> },
      { path: "panel/papelera", element: <RutaProtegida element={<MiPapelera />} /> },
      { path: "panel/eventos", element: <RutaProtegida element={<MisEventos />} /> },
      { path: "panel/eventos/papelera", element: <RutaProtegida element={<MiPapeleraEventos />} /> },
      { path: "panel/eventos/nuevo", element: <RutaProtegida element={<EventoNuevo />} /> },
      { path: "panel/eventos/editar/:id", element: <RutaProtegida element={<EventoEditar />} /> },
      { path: "perfil", element: <RutaProtegida element={<Perfil />} /> },
      { path: "perfil/editar", element: <RutaProtegida element={<PerfilEditar />} /> },
      {
        path: "*",
        element: (
          <p className="text-body">
            <title>Pagina no encontrada | Encuentro Iglesia</title>
            Esta pagina no existe.{" "}
            <Link to="/" className="text-accent underline decoration-line underline-offset-4">
              Volver al inicio
            </Link>
          </p>
        ),
      },
    ],
  },
  // El backoffice tiene cascara propia, fuera del Layout publico: barra lateral en vez de
  // la nav del sitio. Una ruta /admin que no exista cae en el "*" del Layout publico.
  {
    path: "/admin",
    element: <RutaProtegida soloAdmin element={<LayoutAdmin />} />,
    children: [
      { index: true, element: <Navigate to="/admin/publicaciones" replace /> },
      { path: "publicaciones", element: <AdminPublicaciones /> },
      // Las altas van antes que "/:id" por claridad. El router igual prefiere el tramo
      // fijo al parametro, asi que "nueva" nunca se toma como un id.
      { path: "publicaciones/nueva", element: <PostNuevo volverA="/admin/publicaciones" /> },
      { path: "publicaciones/:id", element: <AdminPostDetalle /> },
      // La misma pantalla de edicion que usa el autor en /panel, con otra vuelta al terminar
      {
        path: "publicaciones/:id/editar",
        element: <PostEditar volverA="/admin/publicaciones" textoVolver="Volver a las publicaciones" />,
      },
      { path: "eventos", element: <AdminEventos /> },
      { path: "eventos/nuevo", element: <EventoNuevo volverA="/admin/eventos" /> },
      { path: "eventos/:id", element: <AdminEventoDetalle /> },
      {
        path: "eventos/:id/editar",
        element: <EventoEditar volverA="/admin/eventos" textoVolver="Volver a los eventos" />,
      },
      { path: "usuarios", element: <AdminUsuarios /> },
      { path: "usuarios/nueva", element: <UsuarioNuevo /> },
      { path: "usuarios/:id", element: <AdminUsuarioDetalle /> },
      { path: "usuarios/:id/editar", element: <AdminUsuarioEditar /> },
      // El propio perfil tambien dentro del panel, para no caer en la nav del sitio publico
      { path: "perfil", element: <Perfil base="/admin/perfil" /> },
      { path: "perfil/editar", element: <PerfilEditar base="/admin/perfil" /> },
    ],
  },
], { basename: BASE });

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <SessionProvider>
      <RouterProvider router={router} />
    </SessionProvider>
  </StrictMode>,
);
