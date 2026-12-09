import { call } from "../services/api.service.js";

// Las acciones del backoffice, en un solo lugar: las usan las listas y tambien las pantallas
// de detalle. Cada una tiene la forma que pide AccionesPost: { clave, etiqueta, pedido, confirmacion }.
// La etiqueta es corta porque entra en una celda de tabla. Lo que pasa de verdad, y si se puede
// deshacer, lo explica la confirmacion, que es lo que el usuario lee antes de decidir.

const ELIMINAR_POST = {
  clave: "eliminar",
  etiqueta: "Eliminar",
  pedido: (id) => call(`/api/posts/${id}`, "DELETE"),
  confirmacion: {
    pregunta: "Eliminar esta publicacion para siempre?",
    detalle: "Se borra de la base. Esta accion no se puede deshacer.",
    boton: "Si, eliminar para siempre",
  },
};

const A_LA_PAPELERA = {
  clave: "papelera",
  etiqueta: "A la papelera",
  pedido: (id) => call(`/api/posts/${id}`, "PATCH", { eliminado: true }),
  confirmacion: {
    pregunta: "Enviar esta publicacion a la papelera?",
    detalle: "Deja de verse en el sitio. Se puede restaurar desde el backoffice.",
    boton: "Si, enviar a la papelera",
  },
};

const RESTAURAR = {
  clave: "restaurar",
  etiqueta: "Restaurar",
  pedido: (id) => call(`/api/posts/${id}`, "PATCH", { eliminado: false }),
};

export const ACCIONES_POST_VISIBLE = [A_LA_PAPELERA, ELIMINAR_POST];
export const ACCIONES_POST_EN_PAPELERA = [RESTAURAR, ELIMINAR_POST];

// Los eventos tienen papelera igual que las publicaciones: el mismo par de acciones, los
// mismos textos y la misma regla de que solo la de borrar para siempre avisa que no se deshace
const ELIMINAR_EVENTO = {
  clave: "eliminar",
  etiqueta: "Eliminar",
  pedido: (id) => call(`/api/eventos/${id}`, "DELETE"),
  confirmacion: {
    pregunta: "Eliminar este evento para siempre?",
    detalle: "Se borra de la base. Esta accion no se puede deshacer.",
    boton: "Si, eliminar para siempre",
  },
};

const EVENTO_A_LA_PAPELERA = {
  clave: "papelera",
  etiqueta: "A la papelera",
  pedido: (id) => call(`/api/eventos/${id}`, "PATCH", { eliminado: true }),
  confirmacion: {
    pregunta: "Enviar este evento a la papelera?",
    detalle: "Deja de verse en el sitio. Se puede restaurar desde el backoffice.",
    boton: "Si, enviar a la papelera",
  },
};

const RESTAURAR_EVENTO = {
  clave: "restaurar",
  etiqueta: "Restaurar",
  pedido: (id) => call(`/api/eventos/${id}`, "PATCH", { eliminado: false }),
};

export const ACCIONES_EVENTO_VISIBLE = [EVENTO_A_LA_PAPELERA, ELIMINAR_EVENTO];
export const ACCIONES_EVENTO_EN_PAPELERA = [RESTAURAR_EVENTO, ELIMINAR_EVENTO];

// Cambiar el rol no es una accion de fila. No vive entre los botones de la lista sino en el
// bloque Permisos del detalle de la cuenta, que es donde hay lugar para decir que implica.
// Las dos piden confirmacion: dar acceso al backoffice pesa mas que mandar un post a la papelera.
const HACER_ADMIN = {
  clave: "hacer-admin",
  etiqueta: "Hacer administrador",
  pedido: (id) => call(`/api/users/${id}/rol`, "PATCH", { rol: "admin" }),
  confirmacion: {
    pregunta: "Dar acceso de administrador a esta cuenta?",
    detalle:
      "Va a poder ver, editar y eliminar las publicaciones, los eventos y las cuentas de todos, y nombrar a otros administradores. Se puede quitar despues.",
    boton: "Si, hacer administrador",
  },
};

const QUITAR_ADMIN = {
  clave: "quitar-admin",
  etiqueta: "Quitar el acceso",
  pedido: (id) => call(`/api/users/${id}/rol`, "PATCH", { rol: "usuario" }),
  confirmacion: {
    pregunta: "Quitar el acceso de administrador?",
    detalle:
      "La cuenta queda como un usuario comun: solo su propio contenido, sin backoffice. Se puede volver a dar despues.",
    boton: "Si, quitar el acceso",
  },
};

const DAR_DE_BAJA = {
  clave: "baja",
  etiqueta: "Dar de baja",
  pedido: (id) => call(`/api/users/${id}`, "DELETE"),
  confirmacion: {
    pregunta: "Dar de baja esta cuenta?",
    detalle:
      "Sus publicaciones y sus eventos van a la papelera, y deja de poder iniciar sesion. Un administrador la puede reactivar despues.",
    boton: "Si, dar de baja",
  },
};

// Dar de baja es el borrado blando de una cuenta, y esto es la vuelta: la papelera de las
// cuentas es el filtro "bajas" de la lista. No restaura su contenido a proposito, porque
// algunas publicaciones podian estar en la papelera desde antes por decision del propio autor
const REACTIVAR = {
  clave: "reactivar",
  etiqueta: "Reactivar",
  pedido: (id) => call(`/api/users/${id}`, "PATCH", { eliminado: false }),
  confirmacion: {
    pregunta: "Reactivar esta cuenta?",
    detalle:
      "Vuelve a poder iniciar sesion. Sus publicaciones y sus eventos siguen en la papelera: los restaura su autor desde su panel.",
    boton: "Si, reactivar",
  },
};

// Los botones de una cuenta, los mismos en la lista y en el detalle. El rol no esta aca.
// Una cuenta dada de baja solo ofrece volver: no se la puede editar ni cambiarle el rol
// mientras este de baja, porque PUT y PATCH /rol responden 404 sobre ella.
export function accionesDeCuenta(usuario) {
  if (usuario.eliminado) return [REACTIVAR];
  return [DAR_DE_BAJA];
}

// La unica accion del bloque Permisos: la que le falta a esta cuenta. Va en un arreglo porque
// AccionesPost recibe una lista, y vacio sobre una cuenta de baja.
export function accionDeRol(usuario) {
  if (usuario.eliminado) return [];
  return [usuario.rol === "admin" ? QUITAR_ADMIN : HACER_ADMIN];
}
