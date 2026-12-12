"use client";

import { createContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import type {
  AuthContextType,
  User,
  LoginInput,
} from "@/types/auth.types";
import { login as loginRequest, refreshSession } from "@/services/auth.service";
import { setAccessToken, clearAccessToken } from "@/lib/token";

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

let restoreRequest: ReturnType<typeof refreshSession> | null = null;

const restoreSession = () => {
  if (!restoreRequest) {
    restoreRequest = refreshSession().finally(() => {
      restoreRequest = null;
    });
  }

  return restoreRequest;
};

export const AuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const initializeAuth = async () => {
      try {
        const response = await restoreSession();

        if (!active) return;

        const { token, ...userData } = response.data;

        setAccessToken(token);
        setUser(userData);
      } catch {
        if (!active) return;

        clearAccessToken();
        setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void initializeAuth();

    return () => {
      active = false;
    };
  }, []);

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