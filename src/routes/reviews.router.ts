
import { Router } from "express";

import { validateReview } from "../controllers/reviews.controller.js";
import { validate } from "../middlewares/validate.js";
import { createReviewSchema } from "../schemas/review.js";

const router = Router();

// POST /reviews/validate
router.post(
  "/validate",
  validate(createReviewSchema),
  validateReview
);

export default router;
