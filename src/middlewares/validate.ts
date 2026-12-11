import type {
  Request,
  Response,
  NextFunction,
} from "express";

import type { ZodTypeAny } from "zod";
import { badRequest } from "../errors.js";

type ValidationSource = "body" | "query" | "params";

export const validate = (
  schema: ZodTypeAny,
  source: ValidationSource = "body"
) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const issue = result.error.issues[0];

      next(
        badRequest(
          issue.message,
          issue.path.join(".")
        )
      );

      return;
    }

    req.valid = {
      ...req.valid,
      [source]: result.data,
    };

    next();
  };
};