import { useCallback, useState } from "react";
import { SessionContext } from "./session.hooks.js";

// La sesion es { id, email, name, photo, rol, token } y vive en el estado y en localStorage.
// photo la usa el avatar de la barra: viene del login, asi no hay que pedirla en cada pantalla.
// rol es "admin" o undefined: un usuario comun no lo tiene.
// Los hooks para leerla (useSesion, useLogin, useLogout, useActualizarSesion) estan en session.hooks.js.
function leerSesion() {
  try {
    return JSON.parse(localStorage.getItem("sesion"));
  } catch {
    return null;
  }
}

export function SessionProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesion);

  const login = useCallback((datos) => {
    const nueva = {
      id: datos._id,
      email: datos.email,
      name: datos.name,
      photo: datos.photo,
      rol: datos.rol,
      token: datos.token,
    };
    localStorage.setItem("sesion", JSON.stringify(nueva));
    setSesion(nueva);
  }, []);

  // Cambia campos de la sesion sin tocar el token, por ejemplo el nombre despues de editar el perfil
  const actualizar = useCallback((cambios) => {
    setSesion((anterior) => {
      const nueva = { ...anterior, ...cambios };
      localStorage.setItem("sesion", JSON.stringify(nueva));
      return nueva;
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("sesion");
    setSesion(null);
  }, []);

  return (
    <SessionContext.Provider value={{ sesion, login, logout, actualizar }}>
      {children}
    </SessionContext.Provider>
  );
}
