import { db } from "./mongo.client.js";
import { ObjectId } from "mongodb";
import { armarCambios } from "./cambios.js";
import { PROYECCION_PUBLICA } from "./user.service.js";
import { copiaDelAutor } from "./autor.js";

export async function getPosts(filter = {}) {
  const query = { eliminado: { $ne: true } }; //ne: not equal a true, para el soft delete

  if (filter.section) {
    query.section = filter.section;
  }
  if (filter.tags) {
    query.tags = filter.tags;
  }

  const posts = await db.collection("posts").find(query).toArray();
  return posts;
}

// La lectura publica no muestra los posts que estan en la papelera
export async function getPostById(id) {
  const post = await db
    .collection("posts")
    .findOne({ _id: new ObjectId(id), eliminado: { $ne: true } });
  if (!post) return null;
  // Con la copia del autor adentro, esto es una sola consulta. Un post viejo todavia no la
  // tiene: en ese caso se busca el autor como antes, asi nada se rompe mientras falte
  if (post.autor) return { ...post, user: post.autor };
  const user = await db
    .collection("users")
    .findOne({ _id: new ObjectId(post.userId) }, { projection: PROYECCION_PUBLICA });
  return { ...post, user };
}

// Los tags ya llegan como arreglo, los convierte el schema de zod
// Un link o img vacio ("") no se guarda
export async function createPost(post) {
  // autor no viene del cuerpo: postSchema descarta las claves que no declara, asi que nadie
  // puede inventarse un autor desde afuera. Sale de la base, igual que el userId sale del token
  const newPost = { ...post, userId: new ObjectId(post.userId), autor: await copiaDelAutor(post.userId) };
  if (newPost.link === "") delete newPost.link;
  if (newPost.img === "") delete newPost.img;
  await db.collection("posts").insertOne(newPost);

  return newPost;
}

// Devuelve el userId del post como texto, o null si el post no existe.
// Busca tambien en la papelera, para que el dueno pueda restaurar o borrar
export async function getPostOwnerId(id) {
  const post = await db
    .collection("posts")
    .findOne({ _id: new ObjectId(id) }, { projection: { userId: 1 } });
  if (!post) return null;
  return post.userId ? post.userId.toString() : "";
}

export async function hardPostDelete(id) {
  await db.collection("posts").deleteOne({ _id: new ObjectId(id) });
  return id;
}

// true manda el post a la papelera. false lo saca: borra el campo eliminado
export async function setEliminado(id, eliminado) {
  const cambios = eliminado ? { $set: { eliminado: true } } : { $unset: { eliminado: "" } };
  await db.collection("posts").updateOne({ _id: new ObjectId(id) }, cambios);
}

// Los posts en la papelera de un usuario
export async function getPapelera(userId) {
  return db
    .collection("posts")
    .find({ userId: new ObjectId(userId), eliminado: true })
    .toArray();
}

// Los posts en la papelera de todos los autores, cada uno con su autor en user.
// Dos consultas: los posts y, con $in, todos los autores juntos. Sin autor, user es null
export async function getPapeleraTodas() {
  const posts = await db.collection("posts").find({ eliminado: true }).toArray();
  // Si todos traen su copia del autor, no hace falta la segunda consulta
  if (posts.every((p) => p.autor)) return posts.map((p) => ({ ...p, user: p.autor }));
  const userIds = [...new Set(posts.map((p) => p.userId?.toString()).filter(Boolean))].map(
    (id) => new ObjectId(id),
  );
  const autores = await db
    .collection("users")
    .find({ _id: { $in: userIds } }, { projection: PROYECCION_PUBLICA })
    .toArray();
  const autorPorId = new Map(autores.map((a) => [a._id.toString(), a]));
  return posts.map((p) => ({ ...p, user: p.autor ?? autorPorId.get(p.userId?.toString()) ?? null }));
}

// Actualiza la copia del autor en todo lo que publico. Se llama cuando alguien edita su
// perfil: es la escritura en abanico que paga la desnormalizacion
export async function actualizarAutor(userId, autor) {
  await db.collection("posts").updateMany({ userId: new ObjectId(userId) }, { $set: { autor } });
}

// Manda a la papelera todos los posts de un usuario. Se puede repetir
export async function mandarPostsDeUsuarioAPapelera(userId) {
  await db.collection("posts").updateMany({ userId: new ObjectId(userId) }, { $set: { eliminado: true } });
}

// Un campo que llega como "" se borra del post con $unset. El resto va a $set
export async function updatePost(id, updatedData) {
  await db.collection("posts").updateOne({ _id: new ObjectId(id) }, armarCambios(updatedData));
  return updatedData;
}

export async function getPostByUser(userId) {
  const posts = await db
    .collection("posts")
    .find({
      userId: new ObjectId(userId),
      eliminado: { $ne: true },
    })
    .toArray();
  return posts;
}
