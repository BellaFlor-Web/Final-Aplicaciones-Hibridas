// Marca una cuenta como administradora. Es la unica forma de crear el primer admin,
// porque PATCH /api/users/:id/rol ya pide uno.
// Uso, desde back/: node --env-file=.env scripts/hacer-admin.js alguien@email.com
import { db } from "../services/mongo.client.js";

const email = process.argv[2]?.trim().toLowerCase();

async function hacerAdmin() {
  if (!email) {
    console.error("Falta el email. Uso: node --env-file=.env scripts/hacer-admin.js alguien@email.com");
    return 1;
  }

  const resultado = await db
    .collection("users")
    .updateOne({ email, eliminado: { $ne: true } }, { $set: { rol: "admin" } });

  if (resultado.matchedCount === 0) {
    console.error(`No hay una cuenta activa con el email ${email}`);
    return 1;
  }
  if (resultado.modifiedCount === 0) {
    console.log(`${email} ya era administrador. No cambio nada`);
    return 0;
  }
  console.log(`${email} ahora es administrador. El rol viaja en el token: tiene que iniciar sesion de nuevo`);
  return 0;
}

try {
  process.exitCode = await hacerAdmin();
} catch (error) {
  console.error("No se pudo marcar la cuenta como administradora.", error);
  process.exitCode = 1;
} finally {
  await db.client.close();
}
