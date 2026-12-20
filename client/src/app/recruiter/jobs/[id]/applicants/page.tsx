"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import {
  getJobApplicants,
  updateApplicationStatus,
} from "@/services/application.service";
import { getMyJobById } from "@/services/job.service";
import type {
  JobApplicant,
  UpdateApplicationStatus,
  ApplicationStatus,
} from "@/types/application.types";

const statusColors: Record<ApplicationStatus, string> = {
  applied: "bg-blue-500/10 text-blue-400",
  reviewing: "bg-yellow-500/10 text-yellow-400",
  shortlisted: "bg-primary/10 text-primary",
  rejected: "bg-red-500/10 text-red-400",
  hired: "bg-green-500/10 text-green-400",
};

function ApplicantsContent() {
  const { id } = useParams<{ id: string }>();

  const [jobTitle, setJobTitle] = useState("");
  const [applicants, setApplicants] = useState<JobApplicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusError, setStatusError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const fetchApplicants = async () => {
      setLoading(true);
      setError("");

      try {
        const [jobResponse, applicantsResponse] = await Promise.all([
          getMyJobById(id),
          getJobApplicants(id),
        ]);

        if (active) {
          setJobTitle(jobResponse.data.title);
          setApplicants(applicantsResponse.data);
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to fetch applicants"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchApplicants();

    return () => {
      active = false;
    };
  }, [id]);

  const handleStatusChange = async (
    applicationId: string,
    status: UpdateApplicationStatus
  ) => {
    if (updatingId !== null) return;

    setUpdatingId(applicationId);
    setStatusError("");

    try {
      const response = await updateApplicationStatus(
        id,
        applicationId,
        status
      );

      setApplicants((previous) =>
        previous.map((applicant) =>
          applicant._id === applicationId
            ? {
                ...applicant,
                status: response.data.status,
                updatedAt: response.data.updatedAt,
              }
            : applicant
        )
      );
    } catch (error) {
      setStatusError(
        error instanceof Error
          ? error.message
          : "Failed to update application status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <Link
          href="/recruiter/dashboard"
           className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-primary"
        >
          <span aria-hidden="true">←</span> Back to Dashboard
        </Link>

        <h1 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">
          Job <span className="text-primary">Applicants</span>
        </h1>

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
                    Loading applicants...
                </p>
            </div>
        )}

        {error && (
          <p role="alert" className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-400">
            {error}
          </p>
        )}

        {!loading && !error && (
          <>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
                <p className="break-words text-lg font-medium text-muted">
                    {jobTitle}
                </p>

                <span className="rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium">
                    <span className="font-bold text-primary">
                    {applicants.length}
                    </span>{" "}
                    {applicants.length === 1 ? "Applicant" : "Applicants"}
                </span>
            </div>

            {statusError && (
              <p role="alert" className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                {statusError}
              </p>
            )}

            {applicants.length === 0 && (
              <div className="mt-6 rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
                <h2 className="text-xl font-semibold">
                    No applicants yet
                </h2>

                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                    Applications will appear here when candidates
                    apply for this position.
                </p>
            </div>
            )}

            <div className="mt-6 space-y-6">
              {applicants.map((applicant) => (
                <article
                  key={applicant._id}
                  className="rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-primary/50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="break-words text-xl font-semibold">
                        {applicant.candidate?.name || "Unavailable candidate"}
                      </h2>

                      <p className="mt-1 break-all text-sm text-muted">
                        {applicant.candidate?.email}
                      </p>

                      <p className="mt-3 text-xs text-muted">
                        Applied on{" "}
                        {new Date(
                          applicant.appliedAt
                        ).toLocaleDateString("en-IN")}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                        statusColors[applicant.status]
                        }`}
                    >
                      {applicant.status}
                    </span>
                  </div>

                  <div className="mt-6 border-t border-border pt-5">
                    <h3 className="mb-2 text-sm font-semibold">Resume</h3>

                    {applicant.resume &&
                    /^https?:\/\//i.test(applicant.resume) ? (
                      <a
                        href={applicant.resume}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                      >
                        View Resume <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <p className="text-sm text-muted">
                        No accessible resume provided.
                      </p>
                    )}
                  </div>

                  <div className="mt-5">
                    <h3 className="text-sm font-semibold">Cover Letter</h3>

                    <p className="mt-3 whitespace-pre-wrap break-words rounded-lg border border-border bg-background p-4 text-sm leading-relaxed text-muted">
                      {applicant.coverLetter || "Not provided"}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-border pt-5">
                    <label
                      htmlFor={`status-${applicant._id}`}
                      className="mb-2 block text-sm font-medium"
                    >
                      Application Status
                    </label>

                    <select
                      id={`status-${applicant._id}`}
                      value={applicant.status}
                      disabled={updatingId !== null}
                      onChange={(e) =>
                        handleStatusChange(
                          applicant._id,
                          e.target.value as UpdateApplicationStatus
                        )
                      }
                      className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm capitalize text-foreground transition-colors focus:border-primary focus:outline-none disabled:opacity-50 sm:w-56"
                    >
                      <option value="applied" disabled>
                        Applied
                      </option>
                      <option value="reviewing">Reviewing</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="rejected">Rejected</option>
                      <option value="hired">Hired</option>
                    </select>

                    {updatingId === applicant._id && (
                      <p role="status" className="mt-2 text-xs text-muted">
                        Updating status...
                      </p>
                    )}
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

export default function ApplicantsPage() {
  return (
    <ProtectedRoute allowedRoles={["recruiter"]}>
      <Suspense fallback={<p role="status" className="p-8 text-center text-sm text-muted">Loading applicants...</p>}>
        <ApplicantsContent />
      </Suspense>
    </ProtectedRoute>
  );
}