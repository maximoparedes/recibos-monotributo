import { z } from "zod";

export const RegisterSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email invalido"),
  password: z.string().min(8, "La contrasena debe tener al menos 8 caracteres"),
  nombre: z.string().trim().min(2, "El nombre es obligatorio"),
  cuit: z
    .string()
    .trim()
    .regex(/^\d{2}-?\d{8}-?\d{1}$/, "CUIT invalido (formato 20-12345678-9)"),
  domicilio: z.string().trim().min(3, "El domicilio es obligatorio"),
  condicionIva: z.string().trim().min(2).default("Monotributista"),
});

export const ComprobanteSchema = z.object({
  clienteNombre: z.string().trim().min(2, "El cliente es obligatorio"),
  clienteCuit: z
    .string()
    .trim()
    .regex(/^\d{2}-?\d{8}-?\d{1}$/, "CUIT invalido")
    .optional()
    .or(z.literal("")),
  concepto: z.string().trim().min(2, "El concepto es obligatorio"),
  monto: z.coerce.number().positive("El monto debe ser mayor a 0"),
  fecha: z.string().trim().min(1, "La fecha es obligatoria"),
});
