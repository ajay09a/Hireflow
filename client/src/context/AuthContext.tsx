"use client";

import { createContext, useState } from "react";
import type { ReactNode } from "react";
import type {
  AuthContextType,
  User,
  LoginInput,
} from "@/types/auth.types";
import { login as loginRequest } from "@/services/auth.service";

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

  const login = async (data: LoginInput): Promise<void> => {
    setIsLoading(true);

    try {
      const response = await loginRequest(data);
      const { token, ...userData } = response.data;

      setUser(userData);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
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