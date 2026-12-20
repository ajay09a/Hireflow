"use client";

import { useEffect, useState } from "react";
import ApplyJobForm from "@/components/ApplyJobForm";
import { getApplicationByJob } from "@/services/application.service";
import type {
  ApplicationStatusResponse,
} from "@/types/application.types";

const statusStyles = {
  applied: "bg-blue-500/10 text-blue-400",
  reviewing: "bg-yellow-500/10 text-yellow-400",
  shortlisted: "bg-primary/10 text-primary",
  hired: "bg-green-500/10 text-green-400",
  rejected: "bg-red-500/10 text-red-400",
};

interface JobApplicationSectionProps {
  jobId: string;
}

export default function JobApplicationSection({
  jobId,
}: JobApplicationSectionProps) {
  const [application, setApplication] =
    useState<ApplicationStatusResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchApplication = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getApplicationByJob(jobId);

        if (active) {
          setApplication(response);
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to check application status"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchApplication();

    return () => {
      active = false;
    };
  }, [jobId, refreshCount]);

  const refreshApplication = () => {
    setRefreshCount((previous) => previous + 1);
  };

  if (loading) {
    return (
        <div
        role="status"
        className="flex items-center gap-3 py-6 text-sm text-muted"
        >
        <span
            aria-hidden="true"
            className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-primary"
        />
        Checking application status...
        </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5">
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>

        <button
          type="button"
          onClick={refreshApplication}
          className="mt-4 rounded-lg border border-border px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (application?.hasApplied && application.data) {
    return (
      <div className="rounded-2xl border border-border bg-background p-6">
        <h3 className="text-xl font-semibold text-primary">
          Application submitted
        </h3>

        <p className="mt-2 text-sm text-muted">
          You have successfully applied for this job.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <span className="text-sm text-muted">
                Current Status
            </span>
            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                statusStyles[application.data.status]
            }`}>
                {application.data.status}
            </span>
            
        </div>

        <p className="mt-4 text-sm text-muted">
          Applied on{" "}
          {new Date(
            application.data.appliedAt
          ).toLocaleDateString("en-IN")}
        </p>
      </div>
    );
  }

  return (
    <ApplyJobForm
      jobId={jobId}
      onSuccess={refreshApplication}
    />
  );
}