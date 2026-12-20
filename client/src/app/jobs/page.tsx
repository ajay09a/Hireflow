"use client";

import { useEffect, useState } from "react";
import { getJobs } from "@/services/job.service";
import JobCard from "@/components/JobCard";
import type { Job, JobFilters, EmploymentType } from "@/types/job.types";

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] =
    useState<EmploymentType | "">("");

  const [filters, setFilters] = useState<JobFilters>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalJobs, setTotalJobs] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchJobs = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await getJobs({
            ...filters,
            page: currentPage,
            limit: 10,
        });

        if (active) {
          setJobs(response.data);
          setTotalPages(response.totalPages);
          setTotalJobs(response.totalJobs);
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to fetch jobs"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchJobs();

    return () => {
      active = false;
    };
  }, [filters, currentPage]);

  const handleSearch = () => {
    setFilters({
        search: search.trim(),
        location: location.trim(),
        ...(employmentType && { employmentType }),
    });
    setCurrentPage(1);
   };

  const handleReset = () => {
    setSearch("");
    setLocation("");
    setEmploymentType("");
    setFilters({});
    setCurrentPage(1);
  };

  const inputClass =
  "w-full min-w-0 flex-1 rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted transition-colors focus:border-primary focus:outline-none";

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="text-3xl font-bold tracking-tight md:text-5xl">
          Explore <span className="text-primary">opportunities.</span>
        </h1>

        <p className="mt-3 text-muted">
          Discover your next career opportunity.
        </p>

        <form
            onSubmit={(e) => {
                e.preventDefault();
                handleSearch();
            }}
            className="mt-8 flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 lg:flex-row"
        >
            <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Job title or company"
                aria-label="Job title or company"
                className={inputClass}
            />

            <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location"
                aria-label="Location"
                className={inputClass}
            />

            <select
                value={employmentType}
                aria-label="Employment type"
                onChange={(e) =>
                setEmploymentType(e.target.value as EmploymentType | "")
                }
                className={inputClass}
            >
                <option value="">All job types</option>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="internship">Internship</option>
                <option value="contract">Contract</option>
            </select>

            <button
                type="submit"
                className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
                Search
            </button>

            <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-border px-6 py-3 text-sm font-medium text-muted transition-colors hover:border-primary hover:text-primary"
            >
                Reset
            </button>
        </form>

        {loading && (
            <div role="status" className="flex items-center justify-center gap-3 py-16 text-muted">
                <span
                aria-hidden="true"
                className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-primary"
                />
                Loading jobs...
            </div>
        )}

        {error && (
            <div
                role="alert"
                className="mt-8 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
            >
                {error}
            </div>
        )}

        {!loading && !error && jobs.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-border bg-surface px-6 py-16 text-center">
                <h2 className="text-xl font-semibold">
                No jobs found
                </h2>

                <p className="mt-2 text-sm text-muted">
                Try adjusting your search or filters.
                </p>

                <button
                type="button"
                onClick={handleReset}
                className="mt-6 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                Clear Filters
                </button>
            </div>
        )}

        {!loading && !error && (
            <p className="mt-8 text-sm font-medium text-muted">
                {totalJobs} jobs found
            </p>
        )}

        {!loading && !error && jobs.length > 0 && (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {jobs.map((job) => (
                    <JobCard key={job._id} job={job} />
                ))}
            </div>
        )}

        {!loading && !error && totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
                <button
                onClick={() => setCurrentPage((prev) => prev - 1)}
                disabled={currentPage <= 1}
                className="rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium transition-colors enabled:hover:border-primary enabled:hover:text-primary disabled:opacity-40"
                >
                Previous
                </button>

                <span className="text-sm font-medium text-muted">
                Page {currentPage} of {totalPages}
                </span>

                <button
                onClick={() => setCurrentPage((prev) => prev + 1)}
                disabled={currentPage >= totalPages}
                className="rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium transition-colors enabled:hover:border-primary enabled:hover:text-primary disabled:opacity-40"
                >
                Next
                </button>
            </div>
        )}

      </div>
    </main>
  );
}