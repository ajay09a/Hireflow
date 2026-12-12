"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/hooks/useAuth";
import { getMyApplications } from "@/services/application.service";
import type {
  MyApplication,
  ApplicationStatus,
} from "@/types/application.types";

const statusColors: Record<ApplicationStatus, string> = {
  applied: "bg-blue-100 text-blue-700",
  reviewing: "bg-yellow-100 text-yellow-700",
  shortlisted: "bg-purple-100 text-purple-700",
  rejected: "bg-red-100 text-red-700",
  hired: "bg-green-100 text-green-700",
};

function CandidateDashboardContent() {
  const { user } = useAuth();

  const [applications, setApplications] = useState<MyApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchApplications = async () => {
      try {
        const response = await getMyApplications();

        if (active) {
          setApplications(response.data);
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to fetch applications"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchApplications();

    return () => {
      active = false;
    };
  }, []);

  const stats = [
    {
      label: "Total Applications",
      count: applications.length,
    },
    {
      label: "Shortlisted",
      count: applications.filter(
        (app) => app.status === "shortlisted"
      ).length,
    },
    {
      label: "Hired",
      count: applications.filter(
        (app) => app.status === "hired"
      ).length,
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="text-3xl font-bold">
          Welcome, {user?.name}
        </h1>

        <p className="mt-2 text-gray-600">
          Manage and track your job applications.
        </p>

        {loading && <p className="mt-8">Loading applications...</p>}

        {error && (
          <p className="mt-8 text-red-600">{error}</p>
        )}

        {!loading && !error && (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border bg-white p-6"
                >
                  <p className="text-gray-600">{stat.label}</p>

                  <p className="mt-2 text-3xl font-bold">
                    {stat.count}
                  </p>
                </div>
              ))}
            </div>

            <h2 className="mt-10 text-2xl font-semibold">
              My Applications
            </h2>

            {applications.length === 0 && (
              <div className="mt-4 rounded-xl border bg-white p-8 text-center">
                <p>You haven't applied for any jobs yet.</p>

                <Link
                  href="/jobs"
                  className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-2 text-white"
                >
                  Explore Jobs
                </Link>
              </div>
            )}

            <div className="mt-4 space-y-4">
              {applications.map((application) => (
                <article
                  key={application._id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-6"
                >
                  <div>
                    <h3 className="text-lg font-semibold">
                      {application.job?.title || "Job unavailable"}
                    </h3>

                    <p className="text-gray-600">
                      {application.job?.company}
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                      Applied on{" "}
                      {new Date(
                        application.appliedAt
                      ).toLocaleDateString("en-IN")}
                    </p>

                    {application.job?.status === "open" && (
                      <Link
                        href={`/jobs/${application.job._id}`}
                        className="mt-2 inline-block text-sm text-blue-600"
                      >
                        View Job
                      </Link>
                    )}
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-sm font-medium capitalize ${statusColors[application.status]}`}
                  >
                    {application.status}
                  </span>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}


export default function CandidateDashboard() {
  return (
    <ProtectedRoute allowedRoles={["candidate"]}>
        <CandidateDashboardContent />
    </ProtectedRoute>
  )
}