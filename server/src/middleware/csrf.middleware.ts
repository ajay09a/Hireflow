import type {
  Request,
  Response,
  NextFunction,
} from "express";
import { env } from "../config/env.js";
import AppError from "../utils/AppError.js";

export const csrfProtection = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const origin = req.get("Origin");

  if (origin && origin !== env.CLIENT_URL) {
    next(new AppError("Untrusted request origin", 403));
    return;
  }

  next();
};