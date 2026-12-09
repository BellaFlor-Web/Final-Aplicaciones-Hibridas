import { z } from "zod";

// Mismos campos y reglas que back/schemas/post.schema.js
export const SECCIONES = [
  "general",
  "jovenes",
  "matrimonios",
  "educacion",
  "multimedia",
];

export const filtroSchema = z.object({
  section: z.enum(["", ...SECCIONES], {
    message: "Elegi una seccion de la lista",
  }),
});

export const postSchema = z.object({
  name: z
    .string({ message: "El titulo es obligatorio" })
    .trim()
    .min(3, "El titulo debe tener al menos 3 caracteres"),
  description: z
    .string({ message: "La descripcion es obligatoria" })
    .trim()
    .min(10, "La descripcion debe tener al menos 10 caracteres"),
  link: z.url("El link debe ser una URL valida").optional(),
  img: z.url("La imagen debe ser una URL valida").optional(),
  section: z.enum(SECCIONES, { message: "Elegi una seccion de la lista" }),
  // En el formulario es un texto "a, b, c". El backend lo convierte en arreglo.
  tags: z.string().trim().min(1, "Pone al menos una etiqueta"),
});

// La API devuelve tags como arreglo (a veces como texto suelto). El formulario usa "a, b".
export function postAFormulario(post) {
  return {
    name: post.name ?? "",
    description: post.description ?? "",
    section: post.section ?? "general",
    tags: Array.isArray(post.tags) ? post.tags.join(", ") : (post.tags ?? ""),
    link: post.link ?? "",
    img: post.img ?? "",
  };
}
