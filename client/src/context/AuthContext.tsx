"use client";

import { createContext, useState } from "react";
import type { ReactNode } from "react";
import type {
  AuthContextType,
  User,
  LoginInput,
} from "@/types/auth.types";
import { login as loginRequest } from "@/services/auth.service";
import { setAccessToken, clearAccessToken } from "@/lib/token";

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const AuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = async (data: LoginInput): Promise<User> => {
    setIsLoading(true);

    try {
      const response = await loginRequest(data);
      const { token, ...userData } = response.data;

      setAccessToken(token);

      setUser(userData);
      return userData;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    clearAccessToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};