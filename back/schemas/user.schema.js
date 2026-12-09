import { z } from "zod";

// Los usuarios se crean solo con POST /api/auth/registro

const email = z
  .string({ message: "El email es obligatorio" })
  .trim()
  .toLowerCase()
  .pipe(z.email("El email no es valido"));

const name = z
  .string({ message: "El nombre es obligatorio" })
  .trim()
  .min(2, "El nombre debe tener al menos 2 caracteres");

// POST /api/auth/registro
export const registroSchema = z.object({
  name,
  email,
  password: z
    .string({ message: "La contrasena es obligatoria" })
    .min(6, "La contrasena debe tener al menos 6 caracteres"),
  photo: z.url("La foto debe ser una URL valida").optional(),
  description: z.string().trim().optional(),
});

// PUT /api/users/:id. Todo es opcional pero tiene que venir algun campo.
// photo o description en "" borran ese campo del perfil
export const perfilSchema = z
  .object({
    name,
    photo: z.union([z.literal(""), z.url("La foto debe ser una URL valida")]),
    description: z.string({ message: "La descripcion debe ser un texto" }).trim(),
  })
  .partial()
  .refine((datos) => Object.keys(datos).length > 0, "No hay datos para actualizar");

// PATCH /api/users/:id/rol. "usuario" no se guarda: borra el campo rol
export const rolSchema = z.object({
  rol: z.enum(["admin", "usuario"], { message: 'El rol debe ser "admin" o "usuario"' }),
});

// Query de GET /api/users
export const usersQuerySchema = z.object({
  estado: z
    .enum(["activas", "bajas", "todas"], {
      message: 'El estado debe ser "activas", "bajas" o "todas"',
    })
    .optional(),
});

// POST /api/auth/login
export const loginSchema = z.object({
  email,
  password: z
    .string({ message: "La contrasena es obligatoria" })
    .min(1, "La contrasena es obligatoria"),
});
