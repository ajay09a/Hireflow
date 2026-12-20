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
    if(loading) return;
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
      <p role="status" className="mt-6 rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-400">
        Application submitted successfully!
      </p>
    );
  }

  const inputClass =
  "w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted transition-colors focus:border-primary focus:outline-none";

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-6">
      <h2 className="text-2xl font-semibold tracking-tight">Apply for this position</h2>

      <p className="text-sm text-muted">
        Share your resume and introduce yourself to the recruiter.
      </p>

      <div>
        <label htmlFor="resume" className="mb-2 block text-sm font-medium">
          Resume URL (optional)
        </label>

        <input
          id="resume"
          type="url"
          value={resume}
          onChange={(e) => setResume(e.target.value)}
          placeholder="https://example.com/resume.pdf"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="coverLetter" className="mb-2 block text-sm font-medium">
          Cover Letter (optional)
        </label>

        <textarea
          id="coverLetter"
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          placeholder="Tell us why you are a good fit..."
          rows={5}
          maxLength={2000}
          className={`${inputClass} resize-y`}
        />

        <p className="mt-2 text-right text-xs text-muted">
          {coverLetter.length}/2000
        </p>
      </div>

      {error && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary-hover disabled:opacity-50 sm:w-auto"
      >
        {loading ? "Submitting..." : "Submit Application"}
      </button>
    </form>
  );
}