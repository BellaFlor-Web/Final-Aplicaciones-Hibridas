import * as authService from "../../services/auth.service.js";
import * as userService from "../../services/user.service.js";

// Responde con el codigo del servicio (409, 401) o con 500 si es un error inesperado
function responderError(res, error, mensaje) {
  if (error.status) return res.status(error.status).json({ message: error.message });
  console.error(mensaje, error);
  res.status(500).json({ message: mensaje });
}

export async function registro(req, res) {
  try {
    // req.body ya paso por validate(registroSchema)
    const usuario = await authService.registrar(req.body);
    res.status(201).json(usuario);
  } catch (error) {
    responderError(res, error, "Ocurrio un error al registrar el usuario");
  }
}

export async function login(req, res) {
  try {
    const sesion = await authService.login(req.body);
    res.status(200).json(sesion);
  } catch (error) {
    responderError(res, error, "Ocurrio un error al iniciar sesion");
  }
}

// req.usuario lo deja validarToken con el payload del token.
// Devuelve el usuario de la base, sin password, para tener el perfil actualizado
export async function yo(req, res) {
  try {
    const usuario = await userService.getUserById(req.usuario.id);
    if (usuario === null) return res.status(404).json({ message: "Usuario no encontrado" });
    res.status(200).json(usuario);
  } catch (error) {
    responderError(res, error, "Ocurrio un error al buscar el usuario");
  }
}
