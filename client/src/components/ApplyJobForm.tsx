"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { applyForJob } from "@/services/application.service";

interface ApplyJobFormProps {
  jobId: string;
  onSuccess?: () => void;
}

export default function ApplyJobForm({ jobId, onSuccess }: ApplyJobFormProps) {
  const [resume, setResume] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await applyForJob(jobId, {
        ...(resume.trim() && { resume: resume.trim() }),
        ...(coverLetter.trim() && {
          coverLetter: coverLetter.trim(),
        }),
      });
      onSuccess?.();

      setSuccess(true);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to submit application"
      );
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <p className="mt-6 rounded-lg bg-green-50 p-4 text-green-700">
        Application submitted successfully!
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <h2 className="text-xl font-semibold">Apply for this job</h2>

      <div>
        <label htmlFor="resume" className="mb-2 block font-medium">
          Resume URL (optional)
        </label>

        <input
          id="resume"
          type="url"
          value={resume}
          onChange={(e) => setResume(e.target.value)}
          placeholder="https://example.com/resume.pdf"
          className="w-full rounded-lg border p-3"
        />
      </div>

      <div>
        <label htmlFor="coverLetter" className="mb-2 block font-medium">
          Cover Letter (optional)
        </label>

        <textarea
          id="coverLetter"
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          placeholder="Tell us why you are a good fit..."
          rows={5}
          maxLength={2000}
          className="w-full rounded-lg border p-3"
        />

        <p className="text-right text-sm text-gray-500">
          {coverLetter.length}/2000
        </p>
      </div>

      {error && <p className="text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-blue-600 px-6 py-3 text-white disabled:opacity-50"
      >
        {loading ? "Submitting..." : "Submit Application"}
      </button>
    </form>
  );
}