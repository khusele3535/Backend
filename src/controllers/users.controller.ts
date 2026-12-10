
import type { Request, Response } from "express";
import type { CreateUser } from "../schemas/user.js";

// GET /users
export async function getUsers(
  req: Request,
  res: Response
): Promise<void> {
  try {
    res.json([]);
  } catch (error: unknown) {
    res.status(500).json({
      message: "Серверийн алдаа",
    });
  }
}

// GET /users/:id
export async function getUser(
  req: Request,
  res: Response
): Promise<void> {
  try {
    res.status(404).json({
      message: "Хэрэглэгч олдсонгүй",
    });
  } catch (error: unknown) {
    res.status(500).json({
      message: "Серверийн алдаа",
    });
  }
}

// POST /users
export async function createUser(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { name } = req.valid?.body as CreateUser;

    res.status(201).json({
      id: Date.now(),
      name,
    });
  } catch (error: unknown) {
    res.status(500).json({
      message: "Алдаа гарлаа",
    });
  }
}
