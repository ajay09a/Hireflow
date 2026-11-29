import { z } from "zod";

export const updateApplicationStatusSchema = z.object({
  status: z.enum([
    "reviewing",
    "shortlisted",
    "rejected",
    "hired",
  ]),
});