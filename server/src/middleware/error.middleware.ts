import { Request, Response, NextFunction } from "express";
import AppError from "../utils/AppError.js";

const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!(err instanceof AppError) || err.statusCode >= 500) {
    console.error(err.stack);
  }

  const mongoError = err as Error & { code?: number };

  const isDuplicateKeyError = mongoError.code === 11000;

  const statusCode = err instanceof AppError
    ? err.statusCode
    : isDuplicateKeyError
      ? 409
      : 500;

  const message = isDuplicateKeyError
    ? "A record with these details already exists"
    : err instanceof AppError
      ? err.message
      : process.env.NODE_ENV === "production"
        ? "Internal Server Error"
        : err.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    message,
  });
};

export default errorHandler;