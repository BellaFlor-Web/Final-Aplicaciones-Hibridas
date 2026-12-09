import * as postController from "../controllers/post.controller.js";
import * as postService from "../../services/post.service.js";
import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware.js";
import { validarToken, cuentaActiva, esAdmin, esDuenoOAdmin } from "../../middlewares/auth.middleware.js";
import {
  idParamSchema,
  postSchema,
  postUpdateSchema,
  papeleraSchema,
} from "../../schemas/post.schema.js";

const router = Router();
const validarId = validate(idParamSchema, "params");
// getPostOwnerId busca tambien en la papelera, para que el dueno pueda restaurar o borrar
const esDuenoOAdminPost = esDuenoOAdmin(postService.getPostOwnerId, {
  noEncontrado: "Post no encontrado",
  ajeno: "Solo el autor puede modificar esta publicacion",
});

// Leer es publico
router.get("/api/posts", postController.getPosts);

// La papelera va antes de /:id, si no "papelera" se tomaria como un id
router.get("/api/posts/papelera", validarToken, postController.getPapelera);
router.get("/api/posts/papelera/todas", validarToken, esAdmin, postController.getPapeleraTodas);
router.get("/api/posts/:id", validarId, postController.getPostById);

// Escribir pide token. Modificar y borrar piden ademas ser el dueno o un administrador
router.post("/api/posts", validarToken, cuentaActiva, validate(postSchema), postController.createPost);
router.put("/api/posts/:id", validarToken, validarId, esDuenoOAdminPost, validate(postUpdateSchema), postController.updatePost);
// { eliminado: true } manda a la papelera, { eliminado: false } restaura
router.patch("/api/posts/:id", validarToken, validarId, esDuenoOAdminPost, validate(papeleraSchema), postController.setEliminado);
router.delete("/api/posts/:id", validarToken, validarId, esDuenoOAdminPost, postController.hardPostDelete);

export default router;
