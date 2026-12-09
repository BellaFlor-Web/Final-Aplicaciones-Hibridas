import { z } from "zod";

// Mismas reglas que perfilSchema de back/schemas/user.schema.js
export const perfilSchema = z.object({
  name: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres"),
  photo: z.url("La foto debe ser una URL valida").optional(),
  description: z.string().trim(),
});

// Pasa el usuario de GET /api/auth/yo a los valores del formulario
export function perfilAFormulario(usuario) {
  return {
    name: usuario.name ?? "",
    photo: usuario.photo ?? "",
    description: usuario.description ?? "",
  };
}
