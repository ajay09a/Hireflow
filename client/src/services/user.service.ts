import { apiRequest } from "@/lib/api";
import type { User } from "@/types/auth.types";

interface ProfileResponse {
  success: boolean;
  data: User;
}

export const getProfile = () => {
  return apiRequest<ProfileResponse>("/users/me");
};