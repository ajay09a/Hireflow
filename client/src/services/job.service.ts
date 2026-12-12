import { apiRequest } from "@/lib/api";
import type {
  Job,
  JobFilters,
  JobsResponse,
} from "@/types/job.types";

export const getJobs = (filters: JobFilters = {}) => {
  const params = new URLSearchParams();

  if (filters.page)
    params.set("page", String(filters.page));

  if (filters.limit)
    params.set("limit", String(filters.limit));

  if (filters.search)
    params.set("search", filters.search);

  if (filters.location)
    params.set("location", filters.location);

  if (filters.employmentType)
    params.set("employmentType", filters.employmentType);

  const query = params.toString();

  return apiRequest<JobsResponse>(
    query ? `/jobs?${query}` : "/jobs"
  );
};

export const getJobById = (id: string) => {
  return apiRequest<{ success: boolean; data: Job }>(
    `/jobs/${id}`
  );
};