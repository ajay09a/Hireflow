import { apiRequest } from "@/lib/api";
import type {
  User,
  LoginInput,
  RegisterInput,
} from "@/types/auth.types";

interface LoginResponse {
  success: boolean;
  message: string;
  data: User & {
    token: string;
  };
}

interface RegisterResponse {
  success: boolean;
  message: string;
  data: User;
}

export const login = (data: LoginInput) => {
  return apiRequest<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const register = (data: RegisterInput) => {
  return apiRequest<RegisterResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const refreshSession = () => {
  return apiRequest<LoginResponse>("/auth/refresh", {
    method: "POST",
  });
};

export const logout = () => {
  return apiRequest<{
    success: boolean;
    message: string;
  }>("/auth/logout", {
    method: "POST",
  });
};