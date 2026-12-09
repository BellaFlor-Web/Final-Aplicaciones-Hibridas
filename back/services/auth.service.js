import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { db } from "./mongo.client.js";

const users = db.collection("users");

// Error con el codigo HTTP que el controlador tiene que responder
function errorHttp(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// Saca el hash antes de mandar el usuario al cliente
function sinPassword({ password, ...usuario }) {
  return usuario;
}

export async function registrar({ name, email, password, photo, description }) {
  const existe = await users.findOne({ email });
  if (existe) throw errorHttp(409, "Ya existe un usuario con ese email");

  const nuevo = {
    name,
    email,
    password: await bcrypt.hash(password, 10),
    creadoEn: new Date(),
  };
  // Los campos opcionales solo se guardan si vinieron, para no guardar null
  if (photo) nuevo.photo = photo;
  if (description) nuevo.description = description;
  const { insertedId } = await users.insertOne(nuevo);
  return sinPassword({ _id: insertedId, ...nuevo });
}

export async function login({ email, password }) {
  const usuario = await users.findOne({ email, eliminado: { $ne: true } });
  // Una cuenta de baja no entra. Mismo mensaje si falta el usuario o la contrasena: no dice cual de los dos fallo
  const valido = usuario?.password && (await bcrypt.compare(password, usuario.password));
  if (!valido) throw errorHttp(401, "Email o contrasena incorrectos");

  // rol es undefined en un usuario comun y el token sale sin esa clave
  const payload = {
    id: usuario._id.toString(),
    email: usuario.email,
    name: usuario.name,
    rol: usuario.rol,
  };
  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN ?? "30m",
  });
  return { ...sinPassword(usuario), token };
}
