import type {
  Request,
  Response,
  NextFunction,
  ErrorRequestHandler,
} from "express";

import { AppError, isPrismaError } from "../errors.js";

// Route олдоогүй үед
export function notFound(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  res.status(404).json({
    message: "Route not found",
    path: req.url,
  });
}

// Global Error Handler
export const errorHandler: ErrorRequestHandler = (
  err: unknown,
  req,
  res,
  next
): void => {
  if (res.headersSent) {
    next(err);
    return;
  }

  // AppError
  if (err instanceof AppError) {
    if (err.status >= 500) {
      console.error(err);

      if (process.env.NODE_ENV === "production") {
        res.status(500).json({
          message: "Internal server error",
        });
        return;
      }
    }

    res.status(err.status).json({
      message: err.message,
      field: err.field,
    });
    return;
  }

  // P2025 — Өгөгдөл олдсонгүй
  if (isPrismaError(err, "P2025")) {
    const model = err.meta?.modelName;

    const message =
      model === "Book"
        ? "Ном олдсонгүй"
        : model === "Author"
          ? "Зохиолч олдсонгүй"
          : "Өгөгдөл олдсонгүй";

    res.status(404).json({
      message,
    });
    return;
  }

  // P2002 — Unique constraint
  if (isPrismaError(err, "P2002")) {
    const target = err.meta?.target;

    const isEmail =
      Array.isArray(target) &&
      target.includes("email");

    res.status(409).json({
      message: isEmail
        ? "И-мэйл бүртгэлтэй байна"
        : "Өгөгдөл давхардсан байна",
    });
    return;
  }

  // P2003 — Foreign key constraint
  if (isPrismaError(err, "P2003")) {
    if (req.method === "DELETE") {
      res.status(409).json({
        message: "Холбоотой өгөгдөл байгаа тул устгах боломжгүй",
      });
      return;
    }

    res.status(400).json({
      message: "Зохиолч олдсонгүй",
      field: "authorId",
    });
    return;
  }

  // Бусад тодорхойгүй алдаа
  console.error(err);

  res.status(500).json({
    message: "Internal server error",
  });
};