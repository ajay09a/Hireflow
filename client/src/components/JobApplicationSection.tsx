"use client";

import { useEffect, useState } from "react";
import ApplyJobForm from "@/components/ApplyJobForm";
import { getApplicationByJob } from "@/services/application.service";
import type {
  ApplicationStatusResponse,
} from "@/types/application.types";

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
    return <p>Checking application status...</p>;
  }

  if (error) {
    return (
      <div>
        <p role="alert" className="text-red-600">
          {error}
        </p>

        <button
          type="button"
          onClick={refreshApplication}
          className="mt-2 text-blue-600"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (application?.hasApplied && application.data) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-6">
        <h3 className="text-xl font-semibold text-green-700">
          Already Applied
        </h3>

        <p className="mt-2 text-gray-600">
          You have successfully applied for this job.
        </p>

        <p className="mt-4">
          Current Status:{" "}
          <span className="font-semibold capitalize">
            {application.data.status}
          </span>
        </p>

        <p className="mt-2 text-sm text-gray-500">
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