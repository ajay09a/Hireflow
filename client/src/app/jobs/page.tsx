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

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="text-3xl font-bold">
          Explore Jobs
        </h1>

        <p className="mt-2 text-gray-600">
          Discover your next career opportunity.
        </p>

        <form
            onSubmit={(e) => {
                e.preventDefault();
                handleSearch();
            }}
            className="mt-6 flex flex-wrap gap-3 rounded-xl border bg-white p-4"
        >
            <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Job title or company"
                aria-label="Job title or company"
                className="flex-1 rounded-lg border p-3"
            />

            <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location"
                aria-label="Location"
                className="flex-1 rounded-lg border p-3"
            />

            <select
                value={employmentType}
                aria-label="Employment type"
                onChange={(e) =>
                setEmploymentType(e.target.value as EmploymentType | "")
                }
                className="rounded-lg border p-3"
            >
                <option value="">All job types</option>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="internship">Internship</option>
                <option value="contract">Contract</option>
            </select>

            <button
                type="submit"
                className="rounded-lg bg-blue-600 px-6 py-3 text-white"
            >
                Search
            </button>

            <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border px-6 py-3"
            >
                Reset
            </button>
        </form>

        {loading && (
          <p className="mt-8">Loading jobs...</p>
        )}

        {error && (
          <p className="mt-8 text-red-600">{error}</p>
        )}

        {!loading && !error && jobs.length === 0 && (
          <p className="mt-8 text-gray-600">
            No jobs found.
          </p>
        )}

        {!loading && !error && (
            <p className="mt-6 text-sm text-gray-600">
                {totalJobs} jobs found
            </p>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>

        {!loading && !error && totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
                <button
                onClick={() => setCurrentPage((prev) => prev - 1)}
                disabled={currentPage <= 1}
                className="rounded-lg border px-4 py-2 disabled:opacity-50"
                >
                Previous
                </button>

                <span className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
                </span>

                <button
                onClick={() => setCurrentPage((prev) => prev + 1)}
                disabled={currentPage >= totalPages}
                className="rounded-lg border px-4 py-2 disabled:opacity-50"
                >
                Next
                </button>
            </div>
        )}

      </div>
    </main>
  );
}