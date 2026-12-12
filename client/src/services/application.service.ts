import { apiRequest } from "@/lib/api";
import type {
  Application,
  ApplyJobInput,
  MyApplication,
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