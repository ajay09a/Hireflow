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
  applied: "bg-blue-500/10 text-blue-400",
  reviewing: "bg-yellow-500/10 text-yellow-400",
  shortlisted: "bg-primary/10 text-primary",
  rejected: "bg-red-500/10 text-red-400",
  hired: "bg-green-500/10 text-green-400",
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
      color: "text-primary",
    },
    {
      label: "Shortlisted",
      count: applications.filter(
        (app) => app.status === "shortlisted"
      ).length,
      color: "text-primary",
    },
    {
      label: "Hired",
      count: applications.filter(
        (app) => app.status === "hired"
      ).length,
      color: "text-green-400",
    },
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Welcome,{" "}
          <span className="text-primary">{user?.name}</span>
        </h1>

        <p className="mt-3 text-muted">
          Manage and track your job applications.
        </p>

        {loading && (
          <div
            role="status"
            className="flex items-center justify-center gap-3 py-20"
          >
            <span
              aria-hidden="true"
              className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-primary"
            />
            <p className="text-sm text-muted">
              Loading applications...
            </p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-8 rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-400"
          >
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-primary/50"
                >
                  <p className="text-sm font-medium text-muted">{stat.label}</p>

                  <p className={`mt-3 text-4xl font-bold tracking-tight ${stat.color}`}>
                    {stat.count}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-2xl font-semibold tracking-tight">
                My Applications
              </h2>
              {applications.length > 0 && (
                <Link
                  href="/jobs"
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
                >
                  Explore Jobs
                </Link>
              )}
            </div>

            {applications.length === 0 && (
              <div className="mt-6 rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
                <h3 className="text-xl font-semibold">
                  No applications yet
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                  Your job applications will appear here once you
                  apply for a position. Explore available jobs and
                  take the next step in your career.
                </p>

                <Link
                  href="/jobs"
                  className="mt-6 inline-block rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
                >
                  Explore Jobs
                </Link>
              </div>
            )}

            <div className="mt-4 space-y-4">
              {applications.map((application) => (
                <article
                  key={application._id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-primary/50"
                >
                  <div>
                    <h3 className="break-words text-lg font-semibold">
                      {application.job?.title || "Job unavailable"}
                    </h3>

                    <p className="mt-1 text-sm text-muted">
                      {application.job?.company}
                    </p>

                    <p className="mt-3 text-xs text-muted">
                      Applied on{" "}
                      {new Date(
                        application.appliedAt
                      ).toLocaleDateString("en-IN")}
                    </p>

                    {application.job?.status === "open" && (
                      <Link
                        href={`/jobs/${application.job._id}`}
                        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                      >
                        View Job <span aria-hidden="true">→</span>
                      </Link>
                    )}
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusColors[application.status]}`}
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