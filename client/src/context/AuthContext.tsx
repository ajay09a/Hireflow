"use client";

import { createContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import type {
  AuthContextType,
  User,
  LoginInput,
} from "@/types/auth.types";
import { login as loginRequest, refreshSession, logout as logoutRequest } from "@/services/auth.service";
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

  useEffect(() => {
    const handleSessionExpired = () => {
      clearAccessToken();
      setUser(null);
    };

    window.addEventListener(
      "auth:session-expired",
      handleSessionExpired
    );

    return () => {
      window.removeEventListener(
        "auth:session-expired",
        handleSessionExpired
      );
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

  const logout = async(): Promise<void> => {
    await logoutRequest();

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