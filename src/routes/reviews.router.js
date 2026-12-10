
import { Router } from "express";
import { validate } from "../middlewares/validate.js";
import { createReviewSchema } from "../schemas/review.js";

const router = Router();

// POST /reviews/validate
router.post(
  "/validate",
  validate(createReviewSchema),
  (req, res) => {
    res.status(200).json({
      message: "Review validation амжилттай",
      data: req.valid.body,
    });
  }
);

export default router;
