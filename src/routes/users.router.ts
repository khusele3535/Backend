import { Router } from "express";

import {
  getUsers,
  getUser,
  createUser,
} from "../controllers/users.controller.js";

import { validate } from "../middlewares/validate.js";

import {
  createUserSchema,
  userListQuerySchema,
} from "../schemas/user.js";

import { idParams } from "../schemas/book.js";

const usersRouter = Router();

usersRouter.get(
  "/",
  validate(userListQuerySchema, "query"),
  getUsers
);

usersRouter.get(
  "/:id",
  validate(idParams, "params"),
  getUser
);

usersRouter.post(
  "/",
  validate(createUserSchema),
  createUser
);

export default usersRouter;