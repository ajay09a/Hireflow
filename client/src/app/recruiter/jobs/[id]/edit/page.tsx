"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import JobForm from "@/components/JobForm";
import {
  getMyJobById,
  updateJob,
} from "@/services/job.service";
import type {
  RecruiterJob,
  CreateJobInput,
} from "@/types/job.types";

function EditJobContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [job, setJob] = useState<RecruiterJob | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchJob = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getMyJobById(id);

        if (active) {
          setJob(response.data);
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to fetch job"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchJob();

    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdateJob = async (data: CreateJobInput) => {
    await updateJob(id, data);
    router.replace("/recruiter/dashboard");
  };

  if (loading) {
    return (
        <div
            role="status"
            className="flex items-center justify-center gap-3 py-20"
        >
            <span
                aria-hidden="true"
                className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-primary"
            />
            <p className="text-sm text-muted">Loading job...</p>
        </div>
    );
  }

  if (error || !job) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-10">
        <p
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-400"
        >
            {error || "Job not found"}
        </p>

        <Link
            href="/recruiter/dashboard"
            className="mt-6 inline-block text-sm font-medium text-primary hover:underline"
        >
            ← Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-4xl px-6 py-10">
        <Link
            href="/recruiter/dashboard"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-primary"
        >
            <span aria-hidden="true">←</span> Back to Dashboard
        </Link>
        <div className="rounded-2xl border border-border bg-surface p-6 md:p-8">
          <h1 className="text-3xl font-bold tracking-tight">
            Edit Job
          </h1>

          <p className="mb-8 mt-2 text-sm text-muted">
            Update your job posting.
          </p>

          <JobForm
            key={job._id}
            initialData={job}
            onSubmit={handleUpdateJob}
            submitLabel="Save Changes"
          />
        </div>
      </div>
    </main>
  );
}

export default function EditJobPage() {
  return (
    <ProtectedRoute allowedRoles={["recruiter"]}>
      <Suspense fallback={<p role="status" className="p-8 text-center text-sm text-muted">Loading...</p>}>
        <EditJobContent />
      </Suspense>
    </ProtectedRoute>
  );
}