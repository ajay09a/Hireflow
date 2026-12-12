"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import LogoutButton from "@/components/LogoutButton";

export default function Navbar() {
  const { user, isAuthenticated, isLoading } = useAuth();

  return (
    <nav className="border-b bg-white text-gray-900">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-2xl font-bold text-blue-600">
          HireFlow
        </Link>

        <div className="flex items-center gap-6">
          <Link href="/jobs">Jobs</Link>

          {!isLoading && (
            isAuthenticated && user ? (
              <>
                <Link href={`/${user.role}/dashboard`}>
                  Dashboard
                </Link>

                {user.role === "recruiter" && (
                  <Link href="/recruiter/jobs/create">
                    Post Job
                  </Link>
                )}

                <LogoutButton />
              </>
            ) : (
              <>
                <Link href="/login">Login</Link>

                <Link
                  href="/register"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white"
                >
                  Register
                </Link>
              </>
            )
          )}
        </div>
      </div>
    </nav>
  );
}