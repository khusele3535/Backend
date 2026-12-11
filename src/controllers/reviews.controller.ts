import { getValid } from "../utils/valid.js";

import type { Request, Response } from "express";
import type { CreateReview } from "../schemas/review.js";

// POST /reviews/validate
export function validateReview(
  req: Request,
  res: Response
): void {
  const body = getValid<CreateReview>(req);

  res.status(200).json({
    message: "Review validation амжилттай",
    data: body,
  });
}

