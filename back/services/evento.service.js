import { db } from "./mongo.client.js";
import { ObjectId } from "mongodb";
import { armarCambios } from "./cambios.js";
import { PROYECCION_PUBLICA } from "./user.service.js";
import { copiaDelAutor } from "./autor.js";

const eventos = db.collection("eventos");

// Los eventos ordenados por fecha, el mas proximo primero. Con filtro.section trae solo
// los de esa seccion, igual que getPosts. Un evento viejo sin seccion sale en la lista
// completa y en ninguna seccion, hasta que se lo edite
export async function getEventos(filtro = {}) {
  const query = { eliminado: { $ne: true } }; // la papelera no se ve en las lecturas publicas
  if (filtro.section) query.section = filtro.section;
  return eventos.find(query).sort({ fecha: 1 }).toArray();
}

// La lectura publica no muestra los eventos que estan en la papelera
export async function getEventoById(id) {
  const evento = await eventos.findOne({ _id: new ObjectId(id), eliminado: { $ne: true } });
  if (!evento) return null;
  // Igual que en los posts: con la copia adentro alcanza una consulta, y si el evento es
  // viejo y no la tiene, se busca el autor como antes
  if (evento.autor) return { ...evento, user: evento.autor };
  const user = await db
    .collection("users")
    .findOne({ _id: evento.userId }, { projection: PROYECCION_PUBLICA });
  return { ...evento, user };
}

// La fecha ya llega como Date, la convierte el schema de zod. Un img vacio ("") no se guarda
export async function createEvento(evento) {
  // autor no viene del cuerpo: lo descarta eventoSchema. Sale de la base
  const nuevo = {
    ...evento,
    userId: new ObjectId(evento.userId),
    autor: await copiaDelAutor(evento.userId),
    creadoEn: new Date(),
  };
  if (nuevo.img === "") delete nuevo.img;
  await eventos.insertOne(nuevo);
  return nuevo;
}

// Devuelve el userId del evento como texto, o null si el evento no existe.
// Busca tambien en la papelera, para que el dueno pueda restaurar o borrar desde ahi
export async function getEventoOwnerId(id) {
  const evento = await eventos.findOne({ _id: new ObjectId(id) }, { projection: { userId: 1 } });
  if (!evento) return null;
  return evento.userId ? evento.userId.toString() : "";
}

export async function updateEvento(id, datos) {
  await eventos.updateOne({ _id: new ObjectId(id) }, armarCambios(datos));
  return datos;
}

// { eliminado: true } manda a la papelera, { eliminado: false } restaura. Nunca se guarda
// false: el campo se borra, igual que en los posts y en la baja de una cuenta
export async function setEliminado(id, eliminado) {
  const cambios = eliminado ? { $set: { eliminado: true } } : { $unset: { eliminado: "" } };
  await eventos.updateOne({ _id: new ObjectId(id) }, cambios);
}

// Los eventos en la papelera de un usuario
export async function getPapelera(userId) {
  return eventos.find({ userId: new ObjectId(userId), eliminado: true }).sort({ fecha: 1 }).toArray();
}

// La papelera de todos los autores, para el administrador. Cada evento ya trae a su autor
// adentro, asi que no hace falta una segunda consulta
export async function getPapeleraTodas() {
  const enPapelera = await eventos.find({ eliminado: true }).sort({ fecha: 1 }).toArray();
  if (enPapelera.every((e) => e.autor)) return enPapelera.map((e) => ({ ...e, user: e.autor }));
  const userIds = [...new Set(enPapelera.map((e) => e.userId?.toString()).filter(Boolean))].map(
    (id) => new ObjectId(id),
  );
  const autores = await db
    .collection("users")
    .find({ _id: { $in: userIds } }, { projection: PROYECCION_PUBLICA })
    .toArray();
  const autorPorId = new Map(autores.map((a) => [a._id.toString(), a]));
  return enPapelera.map((e) => ({ ...e, user: e.autor ?? autorPorId.get(e.userId?.toString()) ?? null }));
}

// Borra el evento de la base. La papelera es el paso previo, igual que en los posts
export async function deleteEvento(id) {
  await eventos.deleteOne({ _id: new ObjectId(id) });
  return id;
}

// La escritura en abanico de la desnormalizacion, igual que en los posts
export async function actualizarAutor(userId, autor) {
  await eventos.updateMany({ userId: new ObjectId(userId) }, { $set: { autor } });
}

// Al dar de baja una cuenta, sus eventos van a la papelera igual que sus publicaciones.
// Antes se borraban para siempre; ahora que hay papelera, la baja se puede deshacer
export async function mandarEventosDeUsuarioAPapelera(userId) {
  await eventos.updateMany({ userId: new ObjectId(userId) }, { $set: { eliminado: true } });
}

export async function getEventosByUser(userId) {
  return eventos
    .find({ userId: new ObjectId(userId), eliminado: { $ne: true } })
    .sort({ fecha: 1 })
    .toArray();
}
