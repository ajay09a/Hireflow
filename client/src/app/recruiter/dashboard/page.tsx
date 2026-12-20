"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/hooks/useAuth";
import { getMyJobs, updateJobStatus } from "@/services/job.service";
import type { RecruiterJob } from "@/types/job.types";

function RecruiterDashboardContent() {
  const { user } = useAuth();

  const [jobs, setJobs] = useState<RecruiterJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingJobId, setUpdatingJobId] = useState<string | null>(null);
  const [statusError, setStatusError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchJobs = async () => {
      try {
        const response = await getMyJobs();

        if (active) {
          setJobs(response.data);
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to fetch jobs"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchJobs();

    return () => {
      active = false;
    };
  }, []);

  const stats = [
    {
      label: "Total Jobs",
      count: jobs.length,
       color: "text-primary",
    },
    {
      label: "Open Jobs",
      count: jobs.filter((job) => job.status === "open").length,
      color: "text-green-400",
    },
    {
      label: "Closed Jobs",
      count: jobs.filter((job) => job.status === "closed").length,
       color: "text-muted",
    },
  ];

  const handleToggleJobStatus = async (job: RecruiterJob) => {
    if (updatingJobId !== null) return;

    const newStatus = job.status === "open" ? "closed" : "open";

    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus === "closed" ? "close" : "reopen"} this job?`
    );

    if (!confirmed) return;

    setUpdatingJobId(job._id);
    setStatusError("");

    try {
      const response = await updateJobStatus(job._id, newStatus);

      setJobs((previousJobs) =>
        previousJobs.map((item) =>
          item._id === job._id ? response.data : item
        )
      );
    } catch (error) {
      setStatusError(
        error instanceof Error
          ? error.message
          : "Failed to update job status"
      );
    } finally {
      setUpdatingJobId(null);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-6 py-10">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              Welcome,{" "}
              <span className="text-primary">{user?.name}</span>
            </h1>

            <p className="mt-3 text-muted">
              Manage your job postings and candidates.
            </p>
          </div>

          <Link
            href="/recruiter/jobs/create"
            className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            + Post Job
          </Link>
        </div>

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
              Loading jobs...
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

            <h2 className="mt-10 text-2xl font-semibold tracking-tight">
              My Job Postings
            </h2>

            {statusError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
              >
                {statusError}
              </div>
            )}

            {jobs.length === 0 && (
              <div className="mt-6 rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
                <h3 className="text-xl font-semibold">
                  No job postings yet
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                  Create your first job posting and start connecting
                  with potential candidates.
                </p>

                <Link
                  href="/recruiter/jobs/create"
                  className="mt-6 inline-block rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
                >
                  Create Your First Job
                </Link>
              </div>
            )}

            <div className="mt-4 space-y-4">
              {jobs.map((job) => (
                <article
                  key={job._id}
                  className="rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-primary/50"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="break-words text-xl font-semibold">
                        {job.title}
                      </h3>

                      <p className="mt-1 text-sm text-muted">
                        {job.company} · {job.location}
                      </p>

                      <p className="mt-3 text-xs text-muted">
                        Posted on{" "}
                        {new Date(job.createdAt).toLocaleDateString("en-IN")}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                        job.status === "open"
                          ? "bg-green-500/10 text-green-400"
                          : "bg-background text-muted"
                      }`}
                    >
                      {job.status}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3 border-t border-border pt-5">
                    <Link
                      href={`/recruiter/jobs/${job._id}/applicants`}
                      className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
                    >
                      View Applicants
                    </Link>

                    <Link
                      href={`/recruiter/jobs/${job._id}/edit`}
                      className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
                    >
                      Edit Job
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleToggleJobStatus(job)}
                      disabled={updatingJobId !== null}
                      className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 ${
                        job.status === "open"
                          ? "border-red-500/30 text-red-400 enabled:hover:bg-red-500/10"
                          : "border-green-500/30 text-green-400 enabled:hover:bg-green-500/10"
                      }`}
                    >
                      {updatingJobId === job._id
                        ? "Updating..."
                        : job.status === "open"
                          ? "Close Job"
                          : "Reopen Job"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function RecruiterDashboard() {
  return (
    <ProtectedRoute allowedRoles={["recruiter"]}>
        <RecruiterDashboardContent />
    </ProtectedRoute>
  )
}