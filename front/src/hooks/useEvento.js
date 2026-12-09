import { useRecurso } from "./useRecurso.js";

// Trae un evento por id, con su autor en evento.user.
// Devuelve { evento, cargando, fallo, noExiste }.
export function useEvento(id) {
  const { dato, ...resto } = useRecurso(`/api/eventos/${id}`);
  return { evento: dato, ...resto };
}
