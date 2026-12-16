"use client";

import { Suspense, useEffect, useState } from "react";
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
    return <p className="p-8">Loading job...</p>;
  }

  if (error || !job) {
    return (
      <p className="p-8 text-red-600">
        {error || "Job not found"}
      </p>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="rounded-xl border bg-white p-8">
          <h1 className="text-3xl font-bold">
            Edit Job
          </h1>

          <p className="mb-8 mt-2 text-gray-600">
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
      <Suspense fallback={<p className="p-8">Loading...</p>}>
        <EditJobContent />
      </Suspense>
    </ProtectedRoute>
  );
}