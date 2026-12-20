"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

interface HomeCTAProps {
  className?: string;
}

export default function HomeCTA({ className }: HomeCTAProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <span
        role="status"
        className={`${className ?? ""} opacity-50`}
      >
        Loading...
      </span>
    );
  }

  return (
    <Link
      href={user ? `/${user.role}/dashboard` : "/register"}
      className={className}
    >
      {user ? "Go to Dashboard" : "Get Started"}
    </Link>
  );
}