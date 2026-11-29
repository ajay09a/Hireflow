import mongoose from "mongoose";
import AppError from "./AppError.js";

const validateId = (id: string): void => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new AppError("Invalid ID format", 400);
  }
};

export default validateId;