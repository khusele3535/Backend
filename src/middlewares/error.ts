
import type { Request, Response, NextFunction } from "express";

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

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  console.error(error);

  res.status(500).json({
    message: "Internal server error",
  });
}
