import { z } from "zod";

export const createJobSchema = z.object({
  title: z.string().trim().min(1, "Job title is required"),
  description: z.string().trim().min(1, "Description is required"),
  company: z.string().trim().min(1, "Company is required"),
  location: z.string().trim().min(1, "Location is required"),
  employmentType: z.enum([
    "full-time",
    "part-time",
    "internship",
    "contract",
  ]),
  salary: z.string().optional(),
  skills: z.array(z.string()).optional(),
});

export const getJobsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(50).default(10),

  search: z.string().trim().max(100).optional(),

  location: z.string().trim().max(100).optional(),

  employmentType: z.enum([
    "full-time",
    "part-time",
    "internship",
    "contract",
  ]).optional(),
});

export const updateJobSchema = createJobSchema
  .partial()
  .extend({
    status: z.enum(["open", "closed"]).optional(),
  });