import { z } from "zod";

export const updateApplicationStatusSchema = z.object({
  status: z.enum([
    "reviewing",
    "shortlisted",
    "rejected",
    "hired",
  ]),
});

export const applyForJobSchema = z.object({
  resume: z.url().optional(),
  coverLetter: z.string().trim().max(2000).optional(),
});