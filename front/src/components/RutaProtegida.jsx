import { useEffect } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { tokenVencido, useLogout, useSesion } from "../context/session.hooks.js";

// Muestra el elemento solo con una sesion y un token sin vencer.
// Con soloAdmin pide ademas rol "admin" en la sesion. Sin el, explica por que no se ve en vez de redirigir.
// El backend decide de verdad, tambien con el rol: esto solo evita que el usuario pierda lo que escribe
// o vea pantallas que le van a responder 403.
export default function RutaProtegida({ element, soloAdmin = false }) {
  const sesion = useSesion();
  const logout = useLogout();
  const location = useLocation();
  const vencido = Boolean(sesion) && tokenVencido(sesion.token);

  useEffect(() => {
    if (vencido) logout();
  }, [vencido, logout]);

  if (!sesion || vencido) {
    return <Navigate to="/login" replace state={{ desde: location.pathname }} />;
  }
  if (soloAdmin && sesion.rol !== "admin") {
    // El backoffice no cuelga del Layout publico, asi que este aviso trae su propio marco
    return (
      <main className="mx-auto flex min-h-screen max-w-reading flex-col justify-center px-6">
        <title>Solo administradores | Encuentro Iglesia</title>
        <p className="text-small text-muted">Encuentro Iglesia</p>
        <h1 className="mt-2 text-h1 tracking-tight">Solo para administradores</h1>
        <p className="mt-3 text-body text-ink">Esta parte del sitio es solo para administradores.</p>
        <Link to="/" className="mt-6 inline-block text-accent underline decoration-line underline-offset-4">
          Volver al inicio
        </Link>
      </main>
    );
  }
  return element;
}
