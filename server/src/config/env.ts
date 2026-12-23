import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().min(1).max(65535).default(5001),

  MONGODB_URI: z.string().min(1),

  JWT_SECRET: z.string().min(32),

  CLIENT_URL: z.url().default("http://localhost:3000"),

  REFRESH_TOKEN_SECRET: z.string().min(32),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error(
    "Invalid environment variables:",
    result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }))
  );

  throw new Error("Environment validation failed");
}

export const env = result.data;