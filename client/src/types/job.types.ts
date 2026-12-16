export type EmploymentType =
  | "full-time"
  | "part-time"
  | "internship"
  | "contract";

export interface Job {
  _id: string;
  title: string;
  description: string;
  company: string;
  location: string;
  employmentType: EmploymentType;
  salary?: string;
  skills: string[];
  status: "open" | "closed";
  recruiter: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface JobFilters {
  page?: number;
  limit?: number;
  search?: string;
  location?: string;
  employmentType?: EmploymentType;
}

export interface JobsResponse {
  success: boolean;
  count: number;
  totalJobs: number;
  currentPage: number;
  totalPages: number;
  data: Job[];
}

export interface RecruiterJob extends Omit<Job, "recruiter"> {
  recruiter: string;
}

export interface CreateJobInput {
  title: string;
  description: string;
  company: string;
  location: string;
  employmentType: EmploymentType;
  salary?: string;
  skills?: string[];
}