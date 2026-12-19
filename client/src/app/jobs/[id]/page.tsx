"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getJobById } from "@/services/job.service";
import type { Job } from "@/types/job.types";
import { useAuth } from "@/hooks/useAuth";
import JobApplicationSection from "@/components/JobApplicationSection";

function JobDetailsContent() {
  const { id } = useParams<{ id: string }>();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { user, isLoading: authLoading } = useAuth();

  useEffect(() => {
    let active = true;

    const fetchJob = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getJobById(id);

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
      <div className="mx-auto max-w-4xl px-6 py-10">
        <Link href="/jobs" className="text-blue-600">
          ← Back to Jobs
        </Link>

        <article className="mt-6 rounded-xl border bg-white p-8">
          <h1 className="text-3xl font-bold">
            {job.title}
          </h1>

          <p className="mt-2 text-xl text-gray-600">
            {job.company}
          </p>

          <div className="mt-6 flex flex-wrap gap-4 text-gray-600">
            <span>{job.location}</span>
            <span className="capitalize">
              {job.employmentType}
            </span>
            <span>
              {job.salary || "Salary not disclosed"}
            </span>
          </div>

          <hr className="my-6" />

          <h2 className="text-xl font-semibold">
            Job Description
          </h2>

          <p className="mt-3 whitespace-pre-wrap text-gray-600">
            {job.description}
          </p>

          <h2 className="mt-6 text-xl font-semibold">
            Required Skills
          </h2>

          <div className="mt-3 flex flex-wrap gap-2">
            {job.skills.map((skill, index) => (
              <span
                key={`${skill}-${index}`}
                className="rounded-full bg-blue-50 px-3 py-1 text-blue-700"
              >
                {skill}
              </span>
            ))}
          </div>

          <p className="mt-6 text-sm text-gray-500">
            Posted on{" "}
            {new Date(job.createdAt).toLocaleDateString("en-IN")}
          </p>

          <hr className="my-6" />
            {!authLoading && (
            !user ? (
                <Link
                href="/login"
                className="inline-block rounded-lg bg-blue-600 px-6 py-3 text-white"
                >
                Login to Apply
                </Link>
            ) : user.role === "candidate" ? (
                <JobApplicationSection
                    key={`${user.id}-${job._id}`}
                    jobId={job._id}
                />
            ) : (
                <p className="text-gray-500">
                Only candidates can apply for jobs.
                </p>
            )
          )}

        </article>
      </div>
    </main>
  );
}

export default function JobDetailsPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading job...</p>}>
      <JobDetailsContent />
    </Suspense>
  );
}