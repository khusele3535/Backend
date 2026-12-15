import { z } from "zod";

export const registerSchema = z.object({
  email: z.string()
    .trim()
    .email("Имэйл буруу байна")
    .toLowerCase(),

  name: z.string()
    .trim()
    .min(1, "Нэр хоосон байна"),

  password: z.string()
    .min(8, "Нууц үг хамгийн багадаа 8 тэмдэгт байна")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Нууц үг 72 байтаас хэтрэхгүй байна"
    )
}).strict();

export const loginSchema = z.object({
  email: z.string()
    .trim()
    .email("Имэйл буруу байна")
    .toLowerCase(),

  password: z.string()
    .min(1, "Нууц үг шаардлагатай")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Нууц үг 72 байтаас хэтрэхгүй байна"
    )
}).strict();

export type RegisterInput = z.infer<typeof registerSchema>;

export type LoginInput = z.infer<typeof loginSchema>;