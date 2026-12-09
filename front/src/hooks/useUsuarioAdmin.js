import { useCallback, useEffect, useState } from "react";
import { call } from "../services/api.service.js";
import { TEXTOS_ADMIN, useErrorProtegido } from "./useErrorProtegido.js";

// Trae una cuenta con todo lo que ve un administrador: email, rol y si esta dada de baja.
// GET /api/users/:id es publico y usa PROYECCION_PUBLICA, que esconde el email a proposito.
// Esos datos solo salen del listado de administrador, y no hay un endpoint de una cuenta sola,
// asi que se pide el listado y se busca ahi. Con el tamano de este sitio alcanza; si creciera,
// el arreglo seria agregar GET /api/users/:id protegido con esAdmin.
// Devuelve { usuario, cargando, fallo, recargar }. usuario en null con fallo "" significa que no
// existe. recargar vuelve a pedir la cuenta sin cambiar de pantalla, para despues de un cambio
// de rol: el id no cambio, asi que no marca carga y la ficha de pantalla no parpadea.
export function useUsuarioAdmin(id) {
  const mensajeDeError = useErrorProtegido(TEXTOS_ADMIN);
  // Guarda de que id es la respuesta. Si no coincide con el id pedido, todavia esta cargando.
  // Es el mismo patron de useRecurso: evita un setState dentro del efecto solo para marcar la carga.
  const [resultado, setResultado] = useState({ id: null, usuario: null, fallo: "" });
  // Sube con recargar para volver a pedir la cuenta
  const [intento, setIntento] = useState(0);
  const cargando = resultado.id !== id;

  useEffect(() => {
    let vigente = true;
    call("/api/users?estado=todas")
      .then((usuarios) => {
        if (!vigente) return;
        setResultado({ id, usuario: usuarios.find((u) => u._id === id) ?? null, fallo: "" });
      })
      .catch((error) => {
        if (!vigente) return;
        const mensaje = mensajeDeError(error);
        if (mensaje !== null) setResultado({ id, usuario: null, fallo: mensaje });
      });
    return () => {
      vigente = false;
    };
  }, [id, intento, mensajeDeError]);

  const recargar = useCallback(() => setIntento((n) => n + 1), []);

  if (cargando) return { usuario: null, cargando: true, fallo: "", recargar };
  return { usuario: resultado.usuario, cargando: false, fallo: resultado.fallo, recargar };
}
