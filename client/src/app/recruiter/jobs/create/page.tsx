"use client";

import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import JobForm from "@/components/JobForm";
import { createJob } from "@/services/job.service";
import type { CreateJobInput } from "@/types/job.types";

function CreateJobContent() {
  const router = useRouter();

  const handleCreateJob = async (data: CreateJobInput) => {
    await createJob(data);
    router.replace("/recruiter/dashboard");
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="rounded-xl border bg-white p-8">
          <h1 className="text-3xl font-bold">
            Post a New Job
          </h1>

          <p className="mb-8 mt-2 text-gray-600">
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