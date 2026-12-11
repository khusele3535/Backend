import { getValid } from "../utils/valid.js";
import { toPage } from "../utils/page.js";

import type { Request, Response } from "express";

import type {
  CreateUser,
  UserListQuery,
} from "../schemas/user.js";

import { notFound } from "../errors.js";

// GET /users
export async function getUsers(
  req: Request,
  res: Response
): Promise<void> {
  const { page, limit } = getValid<UserListQuery>(
    req,
    "query"
  );

  const result = toPage([], 0, page, limit);

  res.json(result);
}

// GET /users/:id
export async function getUser(
  req: Request,
  res: Response
): Promise<void> {
  throw notFound("Хэрэглэгч");
}

// POST /users
export async function createUser(
  req: Request,
  res: Response
): Promise<void> {
  const { name } = getValid<CreateUser>(req);

  res.status(201).json({
    id: Date.now(),
    name,
  });
}