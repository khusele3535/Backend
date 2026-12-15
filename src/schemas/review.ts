import { z } from "zod";

// Lab 14 - Review validation
export const createReviewSchema = z.object({
  rating: z.number({
    required_error: "rating заавал оруулна",
    invalid_type_error: "rating тоо байх ёстой"
  })
    .int()
    .min(1, "rating хамгийн багадаа 1 байна")
    .max(5, "rating хамгийн ихдээ 5 байна")
}).strict();

export const updateReviewSchema =
  createReviewSchema.partial();

// Lab 15 - Review database schemas
export const createBookReviewSchema =
  createReviewSchema.extend({
    bookId: z.number().int().positive(),
    comment: z.string().trim().min(1).max(1000).optional()
  }).strict();

export const updateBookReviewSchema = z.object({
  rating: createReviewSchema.shape.rating.optional(),
  comment: z.string().trim().min(1).max(1000).nullable().optional()
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  "Засах мэдээлэл оруулна уу"
);

// Types
export type CreateReview =
  z.infer<typeof createReviewSchema>;

export type UpdateReview =
  z.infer<typeof updateReviewSchema>;

export type CreateBookReview =
  z.infer<typeof createBookReviewSchema>;

export type UpdateBookReview =
  z.infer<typeof updateBookReviewSchema>;