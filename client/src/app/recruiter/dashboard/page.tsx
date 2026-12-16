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
    },
    {
      label: "Open Jobs",
      count: jobs.filter((job) => job.status === "open").length,
    },
    {
      label: "Closed Jobs",
      count: jobs.filter((job) => job.status === "closed").length,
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
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-7xl px-6 py-10">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Welcome, {user?.name}
            </h1>

            <p className="mt-2 text-gray-600">
              Manage your job postings and candidates.
            </p>
          </div>

          <Link
            href="/recruiter/jobs/create"
            className="rounded-lg bg-blue-600 px-5 py-3 text-white"
          >
            + Post Job
          </Link>
        </div>

        {loading && <p className="mt-8">Loading jobs...</p>}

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
              My Job Postings
            </h2>

            {statusError && (
              <p className="mb-4 text-red-600">{statusError}</p>
            )}

            {jobs.length === 0 && (
              <div className="mt-4 rounded-xl border bg-white p-8 text-center">
                <p>You haven't posted any jobs yet.</p>

                <Link
                  href="/recruiter/jobs/create"
                  className="mt-4 inline-block text-blue-600"
                >
                  Create your first job
                </Link>
              </div>
            )}

            <div className="mt-4 space-y-4">
              {jobs.map((job) => (
                <article
                  key={job._id}
                  className="rounded-xl border bg-white p-6"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-semibold">
                        {job.title}
                      </h3>

                      <p className="mt-1 text-gray-600">
                        {job.company} · {job.location}
                      </p>

                      <p className="mt-2 text-sm text-gray-500">
                        Posted on{" "}
                        {new Date(job.createdAt).toLocaleDateString("en-IN")}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-4 py-2 text-sm font-medium capitalize ${
                        job.status === "open"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {job.status}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      href={`/recruiter/jobs/${job._id}/applicants`}
                      className="rounded-lg bg-blue-50 px-4 py-2 text-sm text-blue-700"
                    >
                      View Applicants
                    </Link>

                    <Link
                      href={`/recruiter/jobs/${job._id}/edit`}
                      className="rounded-lg border px-4 py-2 text-sm"
                    >
                      Edit Job
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleToggleJobStatus(job)}
                      disabled={updatingJobId !== null}
                      className={`rounded-lg px-4 py-2 text-white disabled:opacity-50 ${
                        job.status === "open"
                          ? "bg-red-600 hover:bg-red-700"
                          : "bg-green-600 hover:bg-green-700"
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