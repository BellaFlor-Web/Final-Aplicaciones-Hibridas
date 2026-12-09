import { useEffect, useState } from "react";
import { call } from "../services/api.service.js";

// Trae un recurso con GET, por ejemplo "/api/posts/:id" o "/api/eventos/:id".
// Devuelve { dato, cargando, fallo, noExiste }.
export function useRecurso(uri) {
  // Guarda de que uri es la respuesta. Si no coincide con la uri pedida, todavia esta cargando
  const [resultado, setResultado] = useState({ uri: null, dato: null, fallo: "", noExiste: false });
  const cargando = resultado.uri !== uri;

  useEffect(() => {
    let vigente = true;
    call(uri)
      .then((dato) => vigente && setResultado({ uri, dato, fallo: "", noExiste: false }))
      .catch((error) => {
        if (!vigente) return;
        // 404 si el id no esta en la base, 400 si el id no tiene formato valido
        const noExiste = error.status === 404 || error.status === 400;
        setResultado({ uri, dato: null, fallo: error.message, noExiste });
      });
    return () => {
      vigente = false;
    };
  }, [uri]);

  if (cargando) return { dato: null, cargando, fallo: "", noExiste: false };
  return { dato: resultado.dato, cargando, fallo: resultado.fallo, noExiste: resultado.noExiste };
}
