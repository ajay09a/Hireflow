import crypto from "node:crypto";
import { env } from "../config/env.js";

export const generateRefreshToken = (): string => {
  return crypto.randomBytes(64).toString("hex");
};

export const hashRefreshToken = (token: string): string => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

export const rotateRefreshToken = (token: string): string => {
  return crypto
    .createHmac("sha512", env.REFRESH_TOKEN_SECRET)
    .update(token)
    .digest("hex");
};