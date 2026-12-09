import { z } from "zod";
import { SECCIONES } from "./post.schema.js";

// Acepta "YYYY-MM-DDTHH:mm" (lo que manda <input type="datetime-local">) o una fecha ISO.
// Sin zona horaria, la fecha se lee en la hora local del servidor.
// Devuelve un Date, que Mongo guarda como fecha
const fecha = z
  .string({ message: "La fecha es obligatoria" })
  .trim()
  .refine((valor) => valor !== "" && !Number.isNaN(Date.parse(valor)), "La fecha no es valida")
  .transform((valor) => new Date(valor));

const campos = {
  name: z
    .string({ message: "El nombre es obligatorio" })
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres"),
  description: z
    .string({ message: "La descripcion es obligatoria" })
    .trim()
    .min(10, "La descripcion debe tener al menos 10 caracteres"),
  fecha,
  lugar: z
    .string({ message: "El lugar es obligatorio" })
    .trim()
    .min(3, "El lugar debe tener al menos 3 caracteres"),
  // "" es un campo vacio: al crear no se guarda, al modificar se borra
  img: z.union([z.literal(""), z.url("La imagen debe ser una URL valida")]).optional(),
  // Las mismas secciones que las publicaciones, de post.schema.js: una sola lista para los dos
  // tipos de contenido, asi no se pueden ir separando
  section: z.enum(SECCIONES, { message: "Elegi una seccion de la lista" }),
};

// POST /api/eventos. El userId no viene en el cuerpo: sale del token
export const eventoSchema = z.object(campos);

// PUT /api/eventos/:id, todos los campos son opcionales pero tiene que venir alguno
export const eventoUpdateSchema = eventoSchema
  .partial()
  .refine((datos) => Object.keys(datos).length > 0, "No hay datos para actualizar");

// GET /api/eventos?section=jovenes. Sin el parametro salen todos. Una seccion que no existe
// se rechaza con 400 en vez de devolver una lista vacia que parece un sitio sin eventos
export const eventosQuerySchema = z.object({
  section: z.enum(SECCIONES, { message: "Elegi una seccion de la lista" }).optional(),
});
