import { z } from "zod";
import { isoAInputLocal } from "../utils/fecha.js";
import { SECCIONES } from "./post.schema.js";

// Mismos campos y reglas que back/schemas/evento.schema.js
export const eventoSchema = z.object({
  name: z
    .string({ message: "El nombre es obligatorio" })
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres"),
  description: z
    .string({ message: "La descripcion es obligatoria" })
    .trim()
    .min(10, "La descripcion debe tener al menos 10 caracteres"),
  // Lo que da <input type="datetime-local">: "YYYY-MM-DDTHH:mm", o "" si esta vacio
  fecha: z
    .string({ message: "La fecha es obligatoria" })
    .min(1, "La fecha es obligatoria")
    .refine((valor) => !Number.isNaN(Date.parse(valor)), "La fecha no es valida"),
  lugar: z
    .string({ message: "El lugar es obligatorio" })
    .trim()
    .min(3, "El lugar debe tener al menos 3 caracteres"),
  img: z.url("La imagen debe ser una URL valida").optional(),
  section: z.enum(SECCIONES, { message: "Elegi una seccion de la lista" }),
});

// El select de la pantalla de eventos. "" es "todas", que no manda el parametro
export const filtroEventosSchema = z.object({
  section: z.enum(["", ...SECCIONES], { message: "Elegi una seccion de la lista" }),
});

// Pasa un evento de la API a los valores del formulario
export function eventoAFormulario(evento) {
  return {
    name: evento.name ?? "",
    description: evento.description ?? "",
    fecha: isoAInputLocal(evento.fecha),
    lugar: evento.lugar ?? "",
    img: evento.img ?? "",
    // Los eventos creados antes de que existiera la seccion no tienen ninguna. Quedan en
    // vacio a proposito, para que al editarlos haya que elegir una y no se marquen todos
    // como "general" sin que nadie lo decida
    section: evento.section ?? "",
  };
}
