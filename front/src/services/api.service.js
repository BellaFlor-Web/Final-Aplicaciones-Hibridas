// Todos los pedidos a la API pasan por aca. Ningun componente llama a fetch directamente.
// Usa || y no ??: si VITE_API_URL esta vacia en .env, Vite la lee como "" y no como undefined.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3333";

export async function call(uri, method = "GET", body) {
  let token;
  try {
    token = JSON.parse(localStorage.getItem("sesion"))?.token;
  } catch {
    token = undefined;
  }

  const res = await fetch(API_URL + uri, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: "Bearer " + token }),
    },
    body: body && JSON.stringify(body),
  });

  const datos = await res.json().catch(() => null);

  if (!res.ok) {
    // 401: el token ya no sirve. La pagina que llamo cierra la sesion y lleva a /login
    if (res.status === 401) localStorage.removeItem("sesion");
    const error = new Error(datos?.message ?? `La API respondio ${res.status}`);
    error.status = res.status;
    error.errores = datos?.errores ?? [];
    throw error;
  }
  return datos;
}
