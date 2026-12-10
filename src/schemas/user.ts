
import { z } from "zod";

// POST /users
export const createUserSchema = z.object({
  name: z.string({
    required_error: "Нэр шаардлагатай",
    invalid_type_error: "Нэр текст байх ёстой",
  }).trim().min(1, "Нэр хоосон байна"),
}).strict();

// TypeScript types — Lab 13
export type CreateUser = z.infer<typeof createUserSchema>;
