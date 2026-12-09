import { db } from "./mongo.client.js";
import { ObjectId } from "mongodb";

// Desnormalizacion: cada publicacion y cada evento guardan una copia del nombre y la foto de
// su autor, ademas del userId. Asi mostrar quien escribio algo no cuesta una consulta mas ni
// obliga al frontend a bajarse la coleccion de usuarios entera para armar un nombre.
//
// El precio se paga al escribir: cuando alguien edita su perfil hay que actualizar esa copia
// en todo lo que publico. Es una escritura cara y rara a cambio de una lectura barata y
// constante, que es la cuenta que justifica desnormalizar.
//
// La copia es SOLO para mostrar. Quien es el dueno lo dice userId, y ninguna autorizacion
// mira autor: un dato viejo nunca puede convertirse en un permiso.
// Se copian name y photo porque es lo unico que se muestra en una tarjeta o en una fila.
// La description del perfil no se copia: seria una copia mas para mantener al dia sin uso.
export const PROYECCION_AUTOR = { name: 1, photo: 1 };

// La copia que se guarda dentro del documento. Sale de la base y no del token, porque el token
// puede tener el nombre viejo hasta media hora despues de que el usuario lo cambie
export async function copiaDelAutor(userId) {
  const user = await db
    .collection("users")
    .findOne({ _id: new ObjectId(userId) }, { projection: PROYECCION_AUTOR });
  if (!user) return null;
  // photo es opcional: si no tiene, no se guarda la clave
  return user.photo ? { name: user.name, photo: user.photo } : { name: user.name };
}
