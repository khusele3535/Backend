import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../db.js";
import { getValid } from "../utils/valid.js";
import { JWT_SECRET } from "../config.js";
import { unauthorized } from "../errors.js";
import type {
  RegisterInput,
  LoginInput
} from "../schemas/auth.js";

// REGISTER
export async function register(
  req: Request,
  res: Response
): Promise<void> {
  const { email, name, password } = getValid<RegisterInput>(req);

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      email,
      name,
      passwordHash
    }
  });

  res.status(201).json({
    id: user.id,
    email: user.email,
    name: user.name
  });
}

// LOGIN
export async function login(
  req: Request,
  res: Response
): Promise<void> {
  const { email, password } = getValid<LoginInput>(req);

  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    throw unauthorized("Имэйл эсвэл нууц үг буруу");
  }

  const ok = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!ok) {
    throw unauthorized("Имэйл эсвэл нууц үг буруу");
  }

  const token = jwt.sign(
    {
      sub: String(user.id),
      role: user.role
    },
    JWT_SECRET,
    {
      expiresIn: "1h",
      algorithm: "HS256"
    }
  );

  res.json({ token });
}

// ME
export async function me(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) {
    throw unauthorized();
  }

  const user = await prisma.user.findUnique({
    where: {
      id: req.user.id
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true
    }
  });

  if (!user) {
    throw unauthorized("Хэрэглэгч олдсонгүй");
  }

  res.json(user);
}