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
    if (loading) return;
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

  const inputClass =
  "w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted transition-colors focus:border-primary focus:outline-none";

  const labelClass = "mb-2 block text-sm font-medium text-foreground";

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div className="md:col-span-2">
        <label htmlFor="title" className={labelClass}>
          Job Title
        </label>
        <input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={inputClass}
          placeholder="Backend Developer"
          required
        />
      </div>

      <div>
        <label htmlFor="company" className={labelClass}>
          Company
        </label>
        <input
          id="company"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          className={inputClass}
          placeholder="	Company name"
          required
        />
      </div>

      <div>
        <label htmlFor="location" className={labelClass}>
          Location
        </label>
        <input
          id="location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className={inputClass}
          placeholder="Gurugram, India"
          required
        />
      </div>

      <div>
        <label htmlFor="employmentType" className={labelClass}>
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
        <label htmlFor="salary" className={labelClass}>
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

      <div className="md:col-span-2">
        <label htmlFor="skills" className={labelClass}>
          Required Skills (optional)
        </label>
        <input
          id="skills"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          placeholder="Node.js, Express, MongoDB"
          className={inputClass}
        />
        <p className="mt-2 text-xs text-muted">
          Separate skills using commas.
        </p>
      </div>

      <div className="md:col-span-2">
        <label htmlFor="description" className={labelClass}>
          Job Description
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={6}
          className={`${inputClass} resize-y`}
          placeholder="Describe the responsibilities, requirements and benefits..."
          required
        />
      </div>

      {error && (
        <p 
            role="alert"
            className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400 md:col-span-2"
        >
            {error}
        </p>
      )}

      <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row md:col-span-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary-hover disabled:opacity-50"
        >
          {loading ? "Saving..." : submitLabel}
        </button>

        <Link
          href="/recruiter/dashboard"
          className="rounded-lg border border-border px-6 py-3 text-center text-sm font-medium text-muted transition-colors hover:border-primary hover:text-primary"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}