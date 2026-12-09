import { createContext, useContext } from "react";
import { jwtDecode } from "jwt-decode";

// El SessionProvider de session.context.jsx llena este contexto con { sesion, login, logout, actualizar }
export const SessionContext = createContext(null);

export function useSesion() {
  return useContext(SessionContext).sesion;
}

export function useLogin() {
  return useContext(SessionContext).login;
}

export function useActualizarSesion() {
  return useContext(SessionContext).actualizar;
}

export function useLogout() {
  return useContext(SessionContext).logout;
}

// true si el token no se puede leer o si su exp ya paso
export function tokenVencido(token) {
  try {
    return jwtDecode(token).exp < Date.now() / 1000;
  } catch {
    return true;
  }
}
