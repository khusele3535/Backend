import { Router } from "express";

import {
  getBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook
} from "../controllers/books.controller.js";

import { validate } from "../middlewares/validate.js";
import { auth, requireRole } from "../middlewares/auth.js";

import {
  createBookSchema,
  updateBookSchema,
  listQuerySchema,
  idParams
} from "../schemas/book.js";

const booksRouter = Router();

// PUBLIC - Бүх хэрэглэгч харах боломжтой
booksRouter.get(
  "/",
  validate(listQuerySchema, "query"),
  getBooks
);

booksRouter.get(
  "/:id",
  validate(idParams, "params"),
  getBook
);

// PROTECTED - Нэвтэрсэн хэрэглэгч нэмэх боломжтой
booksRouter.post(
  "/",
  auth,
  validate(createBookSchema),
  createBook
);

// PROTECTED - Нэвтэрсэн хэрэглэгч засах боломжтой
booksRouter.patch(
  "/:id",
  auth,
  validate(idParams, "params"),
  validate(updateBookSchema),
  updateBook
);

// ADMIN ONLY - Зөвхөн ADMIN устгах боломжтой
booksRouter.delete(
  "/:id",
  auth,
  requireRole("ADMIN"),
  validate(idParams, "params"),
  deleteBook
);

export default booksRouter;