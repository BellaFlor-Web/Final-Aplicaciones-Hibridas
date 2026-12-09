// Copia el nombre y la foto de cada autor dentro de sus publicaciones y sus eventos.
// Es la migracion de una sola vez que acompana a la desnormalizacion del autor: los documentos
// nuevos ya nacen con la copia, y este script completa los que se crearon antes.
// Se puede correr las veces que haga falta: deja el mismo resultado siempre.
// Uso, desde back/: node --env-file=.env scripts/copiar-autor.js
//           y para ver que haria sin escribir: node --env-file=.env scripts/copiar-autor.js --simular
import { db } from "../services/mongo.client.js";
import { PROYECCION_AUTOR } from "../services/autor.js";

const simular = process.argv.includes("--simular");

// Cuantos documentos de la coleccion no tienen la copia todavia
const faltan = (coleccion) => db.collection(coleccion).countDocuments({ autor: { $exists: false } });

async function copiarAutor() {
  const antes = { posts: await faltan("posts"), eventos: await faltan("eventos") };
  console.log(`Sin copia del autor: ${antes.posts} publicaciones y ${antes.eventos} eventos`);
  if (simular) console.log("Modo simulacion: no se escribe nada\n");

  // Control antes de empezar: el userId tiene que ser ObjectId en todos lados. Si alguno quedo
  // como texto, este script no lo encontraria y lo dejaria sin copia sin decir nada
  for (const coleccion of ["posts", "eventos"]) {
    const texto = await db.collection(coleccion).countDocuments({ userId: { $type: "string" } });
    if (texto > 0) {
      console.error(`\nFrenado: ${texto} documentos de ${coleccion} tienen el userId como texto y no como ObjectId.`);
      console.error("Esos documentos tampoco los encuentra getPostByUser, asi que su autor no los ve en su panel.");
      console.error("Hay que normalizarlos antes de copiar el autor.");
      return 1;
    }
  }

  const usuarios = await db.collection("users").find({}, { projection: PROYECCION_AUTOR }).toArray();
  let publicaciones = 0;
  let eventos = 0;

  for (const usuario of usuarios) {
    // photo es opcional: si no tiene, la copia va sin esa clave
    const autor = usuario.photo ? { name: usuario.name, photo: usuario.photo } : { name: usuario.name };
    const suyos = { userId: usuario._id };
    if (simular) {
      publicaciones += await db.collection("posts").countDocuments(suyos);
      eventos += await db.collection("eventos").countDocuments(suyos);
      continue;
    }
    publicaciones += (await db.collection("posts").updateMany(suyos, { $set: { autor } })).modifiedCount;
    eventos += (await db.collection("eventos").updateMany(suyos, { $set: { autor } })).modifiedCount;
  }

  console.log(`${simular ? "Se escribirian" : "Actualizados"}: ${publicaciones} publicaciones y ${eventos} eventos, de ${usuarios.length} cuentas`);
  if (simular) return 0;

  // Control: lo que quede sin copia es contenido cuyo autor ya no existe. El codigo lo tolera,
  // porque busca el autor como antes cuando la copia falta, pero conviene saber que esta ahi
  const despues = { posts: await faltan("posts"), eventos: await faltan("eventos") };
  console.log(`Siguen sin copia: ${despues.posts} publicaciones y ${despues.eventos} eventos`);
  if (despues.posts || despues.eventos) {
    console.log("Son documentos cuyo autor ya no esta en la base. No es un error: se siguen leyendo igual.");
  }
  return 0;
}

try {
  process.exitCode = await copiarAutor();
} catch (error) {
  console.error("No se pudo copiar el autor.", error);
  process.exitCode = 1;
} finally {
  await db.client.close();
}
