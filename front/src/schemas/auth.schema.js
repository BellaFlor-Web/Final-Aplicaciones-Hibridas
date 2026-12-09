import { z } from "zod";

// Mismas reglas que registroSchema y loginSchema de back/schemas/user.schema.js
const email = z
  .string({ message: "El email es obligatorio" })
  .trim()
  .toLowerCase()
  .pipe(z.email("El email no es valido"));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "La contrasena es obligatoria"),
});

export const registroSchema = z.object({
  name: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres"),
  email,
  password: z.string().min(6, "La contrasena debe tener al menos 6 caracteres"),
});
