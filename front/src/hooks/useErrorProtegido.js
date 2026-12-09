import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router";
import { useLogout } from "../context/session.hooks.js";

// Mensajes de 403 y 404 segun lo que se modifica
export const TEXTOS_POST = {
  prohibido: "Solo el autor puede modificar esta publicacion",
  noExiste: "La publicacion no existe",
};
export const TEXTOS_EVENTO = {
  prohibido: "Solo el autor puede modificar este evento",
  noExiste: "El evento no existe",
};
export const TEXTOS_ADMIN = {
  prohibido: "Solo un administrador puede hacer esto",
  noExiste: "Ya no existe. Recarga la pagina para ver la lista al dia",
};
export const TEXTOS_PERFIL = {
  prohibido: "Solo podes modificar tu perfil",
  noExiste: "El usuario no existe",
};

// Traduce el error de una llamada protegida a un mensaje para la pantalla.
// 401: cierra la sesion, lleva a /login y devuelve null (no hay nada que mostrar).
// 403: el usuario no es el autor. 404: no existe.
export function useErrorProtegido(textos = TEXTOS_POST) {
  const logout = useLogout();
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(
    (error) => {
      if (error.status === 401) {
        logout();
        navigate("/login", { replace: true, state: { desde: location.pathname } });
        return null;
      }
      if (error.status === 403) return textos.prohibido;
      if (error.status === 404) return textos.noExiste;
      return error.message;
    },
    [logout, navigate, location.pathname, textos],
  );
}
