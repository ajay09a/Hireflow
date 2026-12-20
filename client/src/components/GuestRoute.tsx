"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

interface GuestRouteProps {
  children: ReactNode;
}

export default function GuestRoute({ children }: GuestRouteProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    if (user) {
      router.replace(`/${user.role}/dashboard`);
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <p role="status" className="p-8 text-center text-sm text-muted">
        Checking session...
      </p>
    );
  }

  if (user) return null;

  return <>{children}</>;
}