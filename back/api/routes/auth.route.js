import * as authController from "../controllers/auth.controller.js";
import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware.js";
import { validarToken } from "../../middlewares/auth.middleware.js";
import { registroSchema, loginSchema } from "../../schemas/user.schema.js";

const router = Router();

router.post("/api/auth/registro", validate(registroSchema), authController.registro);
router.post("/api/auth/login", validate(loginSchema), authController.login);
router.get("/api/auth/yo", validarToken, authController.yo);

export default router;
