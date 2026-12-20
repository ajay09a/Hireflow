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
    return <p className="p-8 text-center text-sm text-muted">Loading job...</p>;
  }

  if (error || !job) {
    return (
      <p className="p-8 text-center text-sm text-red-400">
        {error || "Job not found"}
      </p>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-4xl px-6 py-10">
        <Link href="/jobs" className="inline-flex items-center text-sm font-medium text-muted transition-colors hover:text-primary">
          ← Back to Jobs
        </Link>

        <article className="mt-6 rounded-2xl border border-border bg-surface p-6 md:p-8">
          <h1 className="break-words text-3xl font-bold tracking-tight md:text-4xl">
            {job.title}
          </h1>

          <p className="mt-2 text-lg text-muted">
            {job.company}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-muted">
            <span>{job.location}</span>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium capitalize text-primary">
              {job.employmentType}
            </span>
            <span className="font-semibold text-primary">
              {job.salary || "Salary not disclosed"}
            </span>
          </div>

          <hr className="my-8 border-border" />

          <h2 className="text-xl font-semibold">
            Job Description
          </h2>

          <p className="mt-4 whitespace-pre-wrap break-words leading-relaxed text-muted">
            {job.description}
          </p>

          <h2 className="mt-6 text-xl font-semibold">
            Required Skills
          </h2>

          <div className="mt-3 flex flex-wrap gap-2">
            {job.skills.map((skill, index) => (
              <span
                key={`${skill}-${index}`}
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium text-muted"
              >
                {skill}
              </span>
            ))}
          </div>

          <p className="mt-8 text-sm text-muted">
            Posted on{" "}
            {new Date(job.createdAt).toLocaleDateString("en-IN")}
          </p>

          <hr className="my-8 border-border" />
            {!authLoading && (
            !user ? (
                <Link
                href="/login"
                className="inline-block rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
                >
                Login to Apply
                </Link>
            ) : user.role === "candidate" ? (
                <JobApplicationSection
                    key={`${user.id}-${job._id}`}
                    jobId={job._id}
                />
            ) : (
                <p className="text-sm text-muted">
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
    <Suspense fallback={<p className="p-8 text-center text-sm text-muted">Loading job...</p>}>
      <JobDetailsContent />
    </Suspense>
  );
}