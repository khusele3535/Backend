
import { z } from "zod";

// POST /books
export const createBookSchema = z.object({
  title: z.string().trim().min(1, "title хоосон байна"),

  price: z.number({
    required_error: "price заавал оруулна",
    invalid_type_error: "price тоо байх ёстой",
  }).int().positive(),

  authorId: z.number().int().positive(),
}).strict();

// PATCH /books/:id
export const updateBookSchema = createBookSchema.extend({
  isAvailable: z.boolean(),
}).partial();

// GET /books
export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(50).default(10),

  sort: z.enum([
    "title",
    "price",
    "createdAt",
    "-title",
    "-price",
    "-createdAt",
  ]).default("createdAt"),

  order: z.enum(["asc", "desc"]).default("asc"),

  q: z.string().optional(),

  authorId: z.coerce.number().int().positive().optional(),

  author: z.string().optional(),

  available: z.enum(["true", "false"]).optional(),

  minPrice: z.string().trim().min(1)
    .pipe(z.coerce.number().finite()).optional(),

  maxPrice: z.string().trim().min(1)
    .pipe(z.coerce.number().finite()).optional(),

  ids: z.string().refine(
    (value) => value.split(",").every(
      (id) => Number.isInteger(Number(id)) && Number(id) > 0
    ),
    "ids зөв тоонууд байх ёстой"
  ).optional(),
}).passthrough();

// ID params
export const idParams = z.object({
  id: z.coerce.number().int().positive(),
});

// TypeScript types — Lab 13
export type CreateBook = z.infer<typeof createBookSchema>;
export type UpdateBook = z.infer<typeof updateBookSchema>;
export type ListQuery = z.infer<typeof listQuerySchema>;
export type IdParams = z.infer<typeof idParams>;
