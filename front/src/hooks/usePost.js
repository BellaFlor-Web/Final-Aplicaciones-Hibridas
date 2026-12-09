import { useRecurso } from "./useRecurso.js";

// Trae una publicacion por id, con su autor en post.user.
// Devuelve { post, cargando, fallo, noExiste }.
export function usePost(id) {
  const { dato, ...resto } = useRecurso(`/api/posts/${id}`);
  return { post: dato, ...resto };
}
