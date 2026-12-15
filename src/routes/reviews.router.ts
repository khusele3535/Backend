import { Router } from "express";

import {
  validateReview,
  getReviews,
  getReview,
  createReview,
  updateReview,
  deleteReview
} from "../controllers/reviews.controller.js";

import { validate } from "../middlewares/validate.js";
import { auth, requireRole } from "../middlewares/auth.js";

import {
  createReviewSchema,
  createBookReviewSchema,
  updateBookReviewSchema
} from "../schemas/review.js";

import { idParams } from "../schemas/book.js";

const router = Router();

// Lab 14 - Review validation
router.post(
  "/validate",
  auth,
  validate(createReviewSchema),
  validateReview
);

// PUBLIC - Бүх Review харах
router.get(
  "/",
  getReviews
);

// PUBLIC - Нэг Review харах
router.get(
  "/:id",
  validate(idParams, "params"),
  getReview
);

// PROTECTED - Review нэмэх
router.post(
  "/",
  auth,
  validate(createBookReviewSchema),
  createReview
);

// OWNER ONLY - Өөрийн Review засах
router.patch(
  "/:id",
  auth,
  validate(idParams, "params"),
  validate(updateBookReviewSchema),
  updateReview
);

// ADMIN ONLY - Review устгах
router.delete(
  "/:id",
  auth,
  requireRole("ADMIN"),
  validate(idParams, "params"),
  deleteReview
);

export default router;