import { Router } from "express";

import {
  getAuthors,
  getAuthor,
  createAuthor,
  updateAuthor,
  deleteAuthor,
  getAuthorBooks,
  createAuthorBook
} from "../controllers/authors.controller.js";

import { validate } from "../middlewares/validate.js";
import { auth, requireRole } from "../middlewares/auth.js";

import {
  createAuthorSchema,
  updateAuthorSchema,
  authorListQuerySchema,
  authorBooksQuerySchema,
  createAuthorBookSchema
} from "../schemas/author.js";

import { idParams } from "../schemas/book.js";

const router = Router();

// PUBLIC - Зохиолчдын жагсаалт
router.get(
  "/",
  validate(authorListQuerySchema, "query"),
  getAuthors
);

// PUBLIC - Тухайн зохиолчийн номууд
router.get(
  "/:id/books",
  validate(idParams, "params"),
  validate(authorBooksQuerySchema, "query"),
  getAuthorBooks
);

// PUBLIC - Зохиолчийн мэдээлэл
router.get(
  "/:id",
  validate(idParams, "params"),
  getAuthor
);

// PROTECTED - Зохиолч нэмэх
router.post(
  "/",
  auth,
  validate(createAuthorSchema),
  createAuthor
);

// PROTECTED - Зохиолчид ном нэмэх
router.post(
  "/:id/books",
  auth,
  validate(idParams, "params"),
  validate(createAuthorBookSchema),
  createAuthorBook
);

// PROTECTED - Зохиолчийн мэдээлэл засах
router.patch(
  "/:id",
  auth,
  validate(idParams, "params"),
  validate(updateAuthorSchema),
  updateAuthor
);

// ADMIN ONLY - Зохиолч устгах
router.delete(
  "/:id",
  auth,
  requireRole("ADMIN"),
  validate(idParams, "params"),
  deleteAuthor
);

export default router;