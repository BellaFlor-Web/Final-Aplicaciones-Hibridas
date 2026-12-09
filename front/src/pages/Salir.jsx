import { useEffect } from "react";
import { Navigate } from "react-router";
import { useLogout } from "../context/session.hooks.js";

// Borra la sesion y vuelve al inicio
export default function Salir() {
  const logout = useLogout();

  useEffect(() => {
    logout();
  }, [logout]);

  return <Navigate to="/" replace />;
}
