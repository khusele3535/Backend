import { z } from "zod";
import { createBookSchema } from "./book.js";

// POST /authors
export const createAuthorSchema = z.object({
  name: z.string().trim().min(1, "name хоосон байна"),
  email: z.string().trim().email("email буруу байна"),
}).strict();

// PATCH /authors/:id
export const updateAuthorSchema =
  createAuthorSchema.partial();

// POST /authors/:id/books
export const createAuthorBookSchema =
  createBookSchema.omit({ authorId: true });

// GET /authors
export const authorListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int()
    .min(1).max(50).default(10),

  q: z.string().optional(),
}).passthrough();

// GET /authors/:id/books
export const authorBooksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int()
    .min(1).max(50).default(10),
}).passthrough();

// TypeScript types
export type CreateAuthor = z.infer<typeof createAuthorSchema>;
export type UpdateAuthor = z.infer<typeof updateAuthorSchema>;
export type CreateAuthorBook = z.infer<typeof createAuthorBookSchema>;
export type AuthorListQuery = z.infer<typeof authorListQuerySchema>;
export type AuthorBooksQuery = z.infer<typeof authorBooksQuerySchema>;