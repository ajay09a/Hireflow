import type { Job } from "@/types/job.types";

export type ApplicationStatus =
  | "applied"
  | "reviewing"
  | "shortlisted"
  | "rejected"
  | "hired";

export interface ApplyJobInput {
  resume?: string;
  coverLetter?: string;
}

export interface Application {
  _id: string;
  candidate: string;
  job: string;
  resume?: string;
  coverLetter?: string;
  status: ApplicationStatus;
  appliedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface MyApplication extends Omit<Application, "job"> {
  job: Job | null;
}

export interface JobApplicant extends Omit<Application, "candidate"> {
  candidate: {
    _id: string;
    name: string;
    email: string;
  } | null;
}

export type UpdateApplicationStatus = Exclude<
  ApplicationStatus,
  "applied"
>;

export interface ApplicationStatusResponse {
  success: boolean;
  hasApplied: boolean;
  data: {
    _id: string;
    status: ApplicationStatus;
    appliedAt: string;
  } | null;
}