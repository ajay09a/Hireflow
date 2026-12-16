import { apiRequest } from "@/lib/api";
import type {
  Job,
  JobFilters,
  JobsResponse,
  RecruiterJob,
  CreateJobInput,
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

export const getMyJobs = () => {
  return apiRequest<{
    success: boolean;
    count: number;
    data: RecruiterJob[];
  }>("/jobs/my");
};

export const createJob = (data: CreateJobInput) => {
  return apiRequest<{
    success: boolean;
    message: string;
    data: RecruiterJob;
  }>("/jobs", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const getMyJobById = (id: string) => {
  return apiRequest<{
    success: boolean;
    data: RecruiterJob;
  }>(`/jobs/my/${id}`);
};

export const updateJob = (
  id: string,
  data: Partial<CreateJobInput>
) => {
  return apiRequest<{
    success: boolean;
    message: string;
    data: RecruiterJob;
  }>(`/jobs/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const updateJobStatus = (
  id: string,
  status: "open" | "closed"
) => {
  return apiRequest<{
    success: boolean;
    message: string;
    data: RecruiterJob;
  }>(`/jobs/${id}`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
};