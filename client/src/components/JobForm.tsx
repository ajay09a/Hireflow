"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import type {
  CreateJobInput,
  EmploymentType,
} from "@/types/job.types";

interface JobFormProps {
  initialData?: CreateJobInput;
  onSubmit: (data: CreateJobInput) => Promise<void>;
  submitLabel: string;
}

export default function JobForm({
  initialData,
  onSubmit,
  submitLabel,
}: JobFormProps) {
  const [title, setTitle] = useState(initialData?.title || "");
  const [company, setCompany] = useState(initialData?.company || "");
  const [location, setLocation] = useState(initialData?.location || "");
  const [description, setDescription] = useState(
    initialData?.description || ""
  );

  const [employmentType, setEmploymentType] =
    useState<EmploymentType>(
      initialData?.employmentType || "full-time"
    );

  const [salary, setSalary] = useState(initialData?.salary || "");
  const [skills, setSkills] = useState(
    initialData?.skills?.join(", ") || ""
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await onSubmit({
        title: title.trim(),
        company: company.trim(),
        location: location.trim(),
        description: description.trim(),
        employmentType,
        salary: salary.trim(),
        skills: skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to save job"
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full rounded-lg border p-3";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="title" className="mb-2 block font-medium">
          Job Title
        </label>
        <input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={inputClass}
          required
        />
      </div>

      <div>
        <label htmlFor="company" className="mb-2 block font-medium">
          Company
        </label>
        <input
          id="company"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          className={inputClass}
          required
        />
      </div>

      <div>
        <label htmlFor="location" className="mb-2 block font-medium">
          Location
        </label>
        <input
          id="location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className={inputClass}
          required
        />
      </div>

      <div>
        <label htmlFor="employmentType" className="mb-2 block font-medium">
          Employment Type
        </label>
        <select
          id="employmentType"
          value={employmentType}
          onChange={(e) =>
            setEmploymentType(e.target.value as EmploymentType)
          }
          className={inputClass}
        >
          <option value="full-time">Full-time</option>
          <option value="part-time">Part-time</option>
          <option value="internship">Internship</option>
          <option value="contract">Contract</option>
        </select>
      </div>

      <div>
        <label htmlFor="salary" className="mb-2 block font-medium">
          Salary (optional)
        </label>
        <input
          id="salary"
          value={salary}
          onChange={(e) => setSalary(e.target.value)}
          placeholder="e.g. 10-15 LPA"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="skills" className="mb-2 block font-medium">
          Required Skills (optional)
        </label>
        <input
          id="skills"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          placeholder="Node.js, Express, MongoDB"
          className={inputClass}
        />
        <p className="mt-1 text-sm text-gray-500">
          Separate skills using commas.
        </p>
      </div>

      <div>
        <label htmlFor="description" className="mb-2 block font-medium">
          Job Description
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={6}
          className={inputClass}
          required
        />
      </div>

      {error && (
        <p className="text-red-600">{error}</p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-blue-600 px-6 py-3 text-white disabled:opacity-50"
        >
          {loading ? "Saving..." : submitLabel}
        </button>

        <Link
          href="/recruiter/dashboard"
          className="rounded-lg border px-6 py-3"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}