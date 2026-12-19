import { apiRequest } from "@/lib/api";
import type {
  Application,
  ApplyJobInput,
  MyApplication,
  JobApplicant,
  UpdateApplicationStatus,
  ApplicationStatusResponse,
} from "@/types/application.types";

export const applyForJob = (
  jobId: string,
  data: ApplyJobInput
) => {
  return apiRequest<{
    success: boolean;
    message: string;
    data: Application;
  }>(`/applications/jobs/${jobId}`, {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const getMyApplications = () => {
  return apiRequest<{
    success: boolean;
    data: MyApplication[];
  }>("/applications/my");
};

export const getJobApplicants = (jobId: string) => {
  return apiRequest<{
    success: boolean;
    data: JobApplicant[];
  }>(`/applications/jobs/${jobId}/applicants`);
};

export const updateApplicationStatus = (
  jobId: string,
  applicationId: string,
  status: UpdateApplicationStatus
) => {
  return apiRequest<{
    success: boolean;
    message: string;
    data: Application;
  }>(
    `/applications/jobs/${jobId}/applications/${applicationId}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }
  );
};

export const getApplicationByJob = (jobId: string) => {
  return apiRequest<ApplicationStatusResponse>(
    `/applications/jobs/${jobId}/status`
  );
};