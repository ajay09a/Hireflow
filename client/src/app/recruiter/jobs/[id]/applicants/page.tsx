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
  applied: "bg-gray-100 text-gray-700",
  reviewing: "bg-blue-100 text-blue-700",
  shortlisted: "bg-yellow-100 text-yellow-700",
  rejected: "bg-red-100 text-red-700",
  hired: "bg-green-100 text-green-700",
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
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <Link
          href="/recruiter/dashboard"
          className="text-blue-600"
        >
          ← Back to Dashboard
        </Link>

        <h1 className="mt-6 text-3xl font-bold">
          Job Applicants
        </h1>

        {loading && <p className="mt-6">Loading applicants...</p>}

        {error && (
          <p role="alert" className="mt-6 text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && (
          <>
            <p className="mt-2 text-gray-600">
              {jobTitle} · {applicants.length} applicants
            </p>

            {statusError && (
              <p role="alert" className="mt-4 text-red-600">
                {statusError}
              </p>
            )}

            {applicants.length === 0 && (
              <div className="mt-6 rounded-xl border bg-white p-8 text-center">
                No applications received yet.
              </div>
            )}

            <div className="mt-6 space-y-4">
              {applicants.map((applicant) => (
                <article
                  key={applicant._id}
                  className="rounded-xl border bg-white p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-semibold">
                        {applicant.candidate?.name || "Unavailable candidate"}
                      </h2>

                      <p className="text-gray-600">
                        {applicant.candidate?.email}
                      </p>

                      <p className="mt-2 text-sm text-gray-500">
                        Applied on{" "}
                        {new Date(
                          applicant.appliedAt
                        ).toLocaleDateString("en-IN")}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-4 py-2 text-sm font-medium capitalize ${
                        statusColors[applicant.status]
                      }`}
                    >
                      {applicant.status}
                    </span>
                  </div>

                  <div className="mt-5">
                    <h3 className="font-medium">Resume</h3>

                    {applicant.resume &&
                    /^https?:\/\//i.test(applicant.resume) ? (
                      <a
                        href={applicant.resume}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600"
                      >
                        View Resume
                      </a>
                    ) : (
                      <p className="text-sm text-gray-500">
                        No accessible resume provided.
                      </p>
                    )}
                  </div>

                  <div className="mt-5">
                    <h3 className="font-medium">Cover Letter</h3>

                    <p className="mt-2 whitespace-pre-wrap break-words text-gray-600">
                      {applicant.coverLetter || "Not provided"}
                    </p>
                  </div>

                  <div className="mt-5">
                    <label
                      htmlFor={`status-${applicant._id}`}
                      className="mb-2 block font-medium"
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
                      className="rounded-lg border p-2 capitalize disabled:opacity-50"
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
                      <p className="mt-2 text-sm text-gray-500">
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
      <Suspense fallback={<p className="p-8">Loading...</p>}>
        <ApplicantsContent />
      </Suspense>
    </ProtectedRoute>
  );
}