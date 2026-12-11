import { Router } from "express";

import {
  getAuthors,
  getAuthor,
  createAuthor,
  updateAuthor,
  getAuthorBooks,
  createAuthorBook,
  deleteAuthor,
} from "../controllers/authors.controller.js";

import { validate } from "../middlewares/validate.js";

import {
  createAuthorSchema,
  updateAuthorSchema,
  createAuthorBookSchema,
  authorListQuerySchema,
  authorBooksQuerySchema,
} from "../schemas/author.js";

import { idParams } from "../schemas/book.js";

const router = Router();

router.get(
  "/",
  validate(authorListQuerySchema, "query"),
  getAuthors
);

router.get(
  "/:id/books",
  validate(idParams, "params"),
  validate(authorBooksQuerySchema, "query"),
  getAuthorBooks
);

router.get(
  "/:id",
  validate(idParams, "params"),
  getAuthor
);

router.post(
  "/",
  validate(createAuthorSchema),
  createAuthor
);

router.post(
  "/:id/books",
  validate(idParams, "params"),
  validate(createAuthorBookSchema),
  createAuthorBook
);

router.patch(
  "/:id",
  validate(idParams, "params"),
  validate(updateAuthorSchema),
  updateAuthor
);

router.delete(
  "/:id",
  validate(idParams, "params"),
  deleteAuthor
);

export default router;