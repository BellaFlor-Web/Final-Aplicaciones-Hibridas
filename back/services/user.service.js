import { db } from "./mongo.client.js";
import { ObjectId } from "mongodb";
import { armarCambios } from "./cambios.js";

// Una cuenta dada de baja tiene eliminado: true, nunca false. Las lecturas la esconden
const FILTRO_POR_ESTADO = {
  activas: { eliminado: { $ne: true } },
  bajas: { eliminado: true },
  todas: {},
};

// Un administrador tiene rol: "admin". Un usuario comun no tiene el campo, nunca rol: "usuario"
const CAMBIO_POR_ROL = {
  admin: { $set: { rol: "admin" } },
  usuario: { $unset: { rol: "" } },
};

// Lo que cualquiera ve de un usuario. Es una proyeccion por inclusion a proposito:
// un campo nuevo del documento queda privado hasta que alguien lo agregue aca
export const PROYECCION_PUBLICA = { name: 1, photo: 1, description: 1, creadoEn: 1 };

// estado es "activas", "bajas" o "todas"
// Si la base falla, el error sube al controlador y responde 500
export async function getUsers(estado = "activas") {
  return db
    .collection("users")
    .find(FILTRO_POR_ESTADO[estado], { projection: { password: 0 } }) // el hash nunca sale de la API
    .toArray();
}

// Un usuario sin password, o null si no existe
export async function getUserById(id) {
  return db
    .collection("users")
    .findOne({ _id: new ObjectId(id), eliminado: { $ne: true } }, { projection: { password: 0 } });
}

// El perfil que ve cualquiera, o null si no existe o esta dado de baja
export async function getPerfilPublico(id) {
  return db
    .collection("users")
    .findOne({ _id: new ObjectId(id), eliminado: { $ne: true } }, { projection: PROYECCION_PUBLICA });
}

// Cambia name, photo o description. Un "" borra ese campo.
// Devuelve el usuario actualizado sin password, o null si no existe o esta dada de baja:
// un token emitido antes de la baja sigue con firma valida hasta que venza
export async function updateUser(id, datos) {
  return db
    .collection("users")
    .findOneAndUpdate({ _id: new ObjectId(id), eliminado: { $ne: true } }, armarCambios(datos), {
      returnDocument: "after",
      projection: { password: 0 },
    });
}

// rol es "admin" o "usuario". Devuelve el usuario actualizado sin password,
// o null si no existe o esta dada de baja
export async function cambiarRol(id, rol) {
  return db
    .collection("users")
    .findOneAndUpdate({ _id: new ObjectId(id), eliminado: { $ne: true } }, CAMBIO_POR_ROL[rol], {
      returnDocument: "after",
      projection: { password: 0 },
    });
}

export async function existeUsuario(id) {
  const total = await db
    .collection("users")
    .countDocuments({ _id: new ObjectId(id), eliminado: { $ne: true } }, { limit: 1 });
  return total > 0;
}

// Reactiva una cuenta dada de baja: le saca el campo eliminado, nunca lo pone en false.
// Devuelve la cuenta ya reactivada, o null si ese id no existe.
// No toca sus publicaciones ni sus eventos: al dar de baja fueron a la papelera, pero algunos
// podian estar ahi desde antes por decision del propio autor, y desde afuera no hay forma de
// distinguirlos. La cuenta vuelve y el autor restaura lo que quiera desde su papelera.
export async function reactivarUsuario(id) {
  return db
    .collection("users")
    .findOneAndUpdate({ _id: new ObjectId(id) }, { $unset: { eliminado: "" } }, {
      returnDocument: "after",
      projection: { password: 0 },
    });
}

// Da de baja la cuenta. Los posts y eventos los baja el controlador. Se puede repetir.
// Devuelve false si el id no esta en la coleccion
export async function bajaUsuario(id) {
  const { matchedCount } = await db
    .collection("users")
    .updateOne({ _id: new ObjectId(id) }, { $set: { eliminado: true } });
  return matchedCount > 0;
}
