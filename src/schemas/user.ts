import { z } from "zod";

// POST /users
export const createUserSchema = z.object({
  name: z.string({
    required_error: "Нэр шаардлагатай",
    invalid_type_error: "Нэр текст байх ёстой",
  }).trim().min(1, "Нэр хоосон байна"),
}).strict();

// GET /users — Pagination
export const userListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
}).passthrough();

// TypeScript types
export type CreateUser = z.infer<typeof createUserSchema>;

export type UserListQuery = z.infer<typeof userListQuerySchema>;