"use client";

import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import JobForm from "@/components/JobForm";
import { createJob } from "@/services/job.service";
import type { CreateJobInput } from "@/types/job.types";
import Link from "next/link";

function CreateJobContent() {
  const router = useRouter();

  const handleCreateJob = async (data: CreateJobInput) => {
    await createJob(data);
    router.replace("/recruiter/dashboard");
  };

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
            Post a New Job
          </h1>

          <p className="mb-8 mt-2 text-sm text-muted">
            Find the right talent for your company.
          </p>

          <JobForm
            onSubmit={handleCreateJob}
            submitLabel="Publish Job"
          />
        </div>
      </div>
    </main>
  );
}

export default function CreateJobPage() {
  return (
    <ProtectedRoute allowedRoles={["recruiter"]}>
      <CreateJobContent />
    </ProtectedRoute>
  );
}