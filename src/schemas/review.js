
import { z } from "zod";

// Review validation
export const createReviewSchema = z.object({
  rating: z.number({
    required_error: "rating заавал оруулна",
    invalid_type_error: "rating тоо байх ёстой",
  })
    .int()
    .min(1, "rating хамгийн багадаа 1 байна")
    .max(5, "rating хамгийн ихдээ 5 байна"),
}).strict();

export const updateReviewSchema =
  createReviewSchema.partial();
