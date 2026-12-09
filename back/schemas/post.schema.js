import { z } from "zod";

export const SECCIONES = [
  "general",
  "jovenes",
  "matrimonios",
  "educacion",
  "multimedia",
];

const objectId = z
  .string({ message: "El id es obligatorio" })
  .regex(/^[0-9a-fA-F]{24}$/, "El id no es valido");

// Para las rutas con :id, por ejemplo DELETE /api/posts/:id
export const idParamSchema = z.object({ id: objectId });

// Acepta "a,b,c" o ["a", "b", "c"] y siempre devuelve un arreglo
const tags = z
  .union([z.string(), z.array(z.string())], {
    message: "Las etiquetas deben ser un texto o una lista de textos",
  })
  .transform((valor) =>
    (typeof valor === "string" ? valor.split(",") : valor)
      .map((tag) => tag.trim())
      .filter(Boolean),
  )
  .refine((lista) => lista.length > 0, "Pone al menos una etiqueta");

const campos = {
  name: z
    .string({ message: "El titulo es obligatorio" })
    .trim()
    .min(3, "El titulo debe tener al menos 3 caracteres"),
  description: z
    .string({ message: "La descripcion es obligatoria" })
    .trim()
    .min(10, "La descripcion debe tener al menos 10 caracteres"),
  // "" es un campo vacio: al crear no se guarda, al modificar se borra
  link: z.union([z.literal(""), z.url("El link debe ser una URL valida")]).optional(),
  img: z.union([z.literal(""), z.url("La imagen debe ser una URL valida")]).optional(),
  section: z.enum(SECCIONES, { message: "Elegi una seccion de la lista" }),
  tags,
};

// POST /api/posts. El userId no viene en el cuerpo: sale del token
export const postSchema = z.object(campos);

// PUT /api/posts/:id, todos los campos son opcionales pero tiene que venir alguno.
// En link e img, el texto vacio "" significa borrar ese campo del post
export const postUpdateSchema = postSchema
  .partial()
  .refine((datos) => Object.keys(datos).length > 0, "No hay datos para actualizar");

// PATCH /api/posts/:id. true manda el post a la papelera, false lo restaura
export const papeleraSchema = z.object({
  eliminado: z.boolean({ message: "eliminado debe ser true o false" }),
});
