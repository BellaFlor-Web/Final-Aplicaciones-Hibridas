import { z } from "zod";

// Mismos valores que usersQuerySchema de back/schemas/user.schema.js
export const ESTADOS_USUARIO = ["activas", "bajas", "todas"];

export const filtroUsuariosSchema = z.object({
  estado: z.enum(ESTADOS_USUARIO, { message: "Elegi un estado de la lista" }),
});
