
import { Router } from "express";

import {
  getBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook,
} from "../controllers/books.controller.js";

import { validate } from "../middlewares/validate.js";

import {
  createBookSchema,
  updateBookSchema,
  listQuerySchema,
  idParams,
} from "../schemas/book.js";

const booksRouter = Router();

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

booksRouter.post(
  "/",
  validate(createBookSchema),
  createBook
);

booksRouter.patch(
  "/:id",
  validate(idParams, "params"),
  validate(updateBookSchema),
  updateBook
);

booksRouter.delete(
  "/:id",
  validate(idParams, "params"),
  deleteBook
);

export default booksRouter;
