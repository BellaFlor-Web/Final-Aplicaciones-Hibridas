import * as userController from "../controllers/user.controller.js";
import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  validarToken,
  esAdmin,
  esMiPerfilOAdmin,
  noEsMiPerfil,
} from "../../middlewares/auth.middleware.js";
import { idParamSchema, papeleraSchema } from "../../schemas/post.schema.js";
import { perfilSchema, rolSchema, usersQuerySchema } from "../../schemas/user.schema.js";

const router = Router();
const validarId = validate(idParamSchema, "params");

// Los usuarios se crean con POST /api/auth/registro y los posts con POST /api/posts
// El listado trae el email de todos, por eso es solo para administradores
router.get("/api/users", validarToken, esAdmin, validate(usersQuerySchema, "query"), userController.getUsers);
router.get("/api/users/:id", validarId, userController.getUserById);
router.get("/api/users/:id/posts", validarId, userController.getPostByUser);
router.get("/api/users/:id/eventos", validarId, userController.getEventosByUser);

// El perfil y la baja los puede tocar el propio usuario o un administrador. perfilSchema solo
// deja nombre, foto y descripcion: el email y la contrasena no se pueden cambiar por aca
router.put("/api/users/:id", validarToken, validarId, esMiPerfilOAdmin, validate(perfilSchema), userController.updatePerfil);
router.delete("/api/users/:id", validarToken, validarId, esMiPerfilOAdmin, userController.deleteUser);
// { eliminado: false } reactiva una cuenta dada de baja. Dar de baja sigue siendo DELETE
router.patch("/api/users/:id", validarToken, validarId, esAdmin, validate(papeleraSchema), userController.setEliminadoUsuario);
router.patch("/api/users/:id/rol", validarToken, validarId, esAdmin, noEsMiPerfil, validate(rolSchema), userController.cambiarRol);

export default router;
