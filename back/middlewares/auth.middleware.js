import jwt from "jsonwebtoken";
import * as userService from "../services/user.service.js";

// Lee "Authorization: Bearer <token>", verifica la firma y el vencimiento,
// y deja el payload { id, email, name, rol } en req.usuario.
// rol solo viene si es "admin": un usuario comun no tiene ese campo.
export function validarToken(req, res, next) {
  try {
    const [bearer, token] = req.headers.authorization.split(" ");
    if (bearer !== "Bearer") throw new Error();
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Token invalido o vencido" });
  }
}

// Va despues de validarToken. La firma del token sigue siendo valida despues de una baja,
// asi que esto pregunta a la base si la cuenta todavia esta activa.
export async function cuentaActiva(req, res, next) {
  try {
    if (!(await userService.existeUsuario(req.usuario.id))) {
      return res.status(401).json({ message: "Token invalido o vencido" });
    }
    next();
  } catch (error) {
    console.error("Error al verificar la cuenta.", error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
}

// Va despues de validarToken. El rol se lee del token, no de la base
export function esAdmin(req, res, next) {
  if (req.usuario.rol !== "admin") {
    return res.status(403).json({ message: "Solo un administrador puede hacer esto" });
  }
  next();
}

// Fabrica de middlewares, por ejemplo esDuenoOAdmin(postService.getPostOwnerId, mensajes).
// getOwnerId(id) devuelve el userId como texto, o null si el documento no existe.
// Va despues de validarToken y de validar el :id.
// Deja pasar al dueno del documento o a un administrador.
export function esDuenoOAdmin(getOwnerId, { noEncontrado, ajeno }) {
  return async (req, res, next) => {
    try {
      const userId = await getOwnerId(req.params.id);
      if (userId === null) return res.status(404).json({ message: noEncontrado });
      if (userId !== req.usuario.id && req.usuario.rol !== "admin") {
        return res.status(403).json({ message: ajeno });
      }
      next();
    } catch (error) {
      console.error("Error al verificar el dueno.", error);
      res.status(500).json({ message: "Error interno del servidor" });
    }
  };
}

// Mongo lee el :id sin distinguir mayusculas y el id del token esta siempre en minusculas.
// Toda comparacion de ids pasa por aca, asi ninguna se olvida de normalizar y el mismo id
// escrito en mayusculas no se toma por otro.
const mismoId = (a, b) => a.toLowerCase() === b.toLowerCase();

// Va despues de validarToken y de validar el :id de /api/users/:id.
// Para PUT y DELETE de /api/users/:id: el propio usuario o un administrador.
// El administrador solo puede cambiar lo que acepta perfilSchema, o sea nombre, foto y
// descripcion: ni el email ni la contrasena, asi no puede apropiarse de una cuenta ajena.
export function esMiPerfilOAdmin(req, res, next) {
  if (!mismoId(req.params.id, req.usuario.id) && req.usuario.rol !== "admin") {
    return res.status(403).json({ message: "Solo podes modificar tu propia cuenta" });
  }
  next();
}

// Un admin no se cambia el rol a si mismo: asi el ultimo admin no puede degradarse
// y dejar el sistema sin ninguno
export function noEsMiPerfil(req, res, next) {
  if (mismoId(req.params.id, req.usuario.id)) {
    return res.status(403).json({ message: "No podes cambiar tu propio rol" });
  }
  next();
}
