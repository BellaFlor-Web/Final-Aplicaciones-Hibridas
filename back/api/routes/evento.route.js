import * as eventoController from "../controllers/evento.controller.js";
import * as eventoService from "../../services/evento.service.js";
import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware.js";
import { validarToken, cuentaActiva, esAdmin, esDuenoOAdmin } from "../../middlewares/auth.middleware.js";
import { idParamSchema, papeleraSchema } from "../../schemas/post.schema.js";
import { eventoSchema, eventoUpdateSchema, eventosQuerySchema } from "../../schemas/evento.schema.js";

const router = Router();
const validarId = validate(idParamSchema, "params");
const esDuenoOAdminEvento = esDuenoOAdmin(eventoService.getEventoOwnerId, {
  noEncontrado: "Evento no encontrado",
  ajeno: "Solo el autor puede modificar este evento",
});

// Leer es publico
router.get("/api/eventos", validate(eventosQuerySchema, "query"), eventoController.getEventos);

// La papelera va antes de /:id, si no "papelera" se tomaria como un id
router.get("/api/eventos/papelera", validarToken, eventoController.getPapelera);
router.get("/api/eventos/papelera/todas", validarToken, esAdmin, eventoController.getPapeleraTodas);
router.get("/api/eventos/:id", validarId, eventoController.getEventoById);

// Escribir pide token. Modificar y borrar piden ademas ser el dueno o un administrador
router.post("/api/eventos", validarToken, cuentaActiva, validate(eventoSchema), eventoController.createEvento);
router.put("/api/eventos/:id", validarToken, validarId, esDuenoOAdminEvento, validate(eventoUpdateSchema), eventoController.updateEvento);
// { eliminado: true } manda a la papelera, { eliminado: false } restaura
router.patch("/api/eventos/:id", validarToken, validarId, esDuenoOAdminEvento, validate(papeleraSchema), eventoController.setEliminado);
router.delete("/api/eventos/:id", validarToken, validarId, esDuenoOAdminEvento, eventoController.deleteEvento);

export default router;
