import type { Request, Response, NextFunction } from "express";
import { ValidationError } from "../utils/error";
import type { ZodType } from "zod";

export const validate = <T extends ZodType>(schema: T) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      throw new ValidationError(
        "Validation failed",
        result.error.issues.map((err) => ({
          field: err.path.join("."),
          message: err.message,
        })),
      );
    }
    next();
  };
};
