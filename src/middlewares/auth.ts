import type { RequestHandler } from "express";
import type { Role } from "@prisma/client";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config.js";
import { unauthorized, forbidden } from "../errors.js";

// AUTHENTICATION
export const auth: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    throw unauthorized();
  }

  try {
    const token = header.slice(7);

    const payload = jwt.verify(token, JWT_SECRET, {
      algorithms: ["HS256"]
    });

    if (typeof payload === "string" || !payload.sub) {
      throw unauthorized();
    }

    const id = Number(payload.sub);
    const role = payload.role;

    if (!Number.isSafeInteger(id) || id <= 0) {
      throw unauthorized();
    }

    if (role !== "USER" && role !== "ADMIN") {
      throw unauthorized();
    }

    req.user = {
      id,
      role
    };

  } catch {
    throw unauthorized();
  }

  next();
};

// AUTHORIZATION
export function requireRole(role: Role): RequestHandler {
  return (req, res, next) => {
    if (!req.user) {
      throw unauthorized();
    }

    if (req.user.role !== role) {
      throw forbidden();
    }

    next();
  };
}