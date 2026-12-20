import Link from "next/link";
import type { Job } from "@/types/job.types";

interface JobCardProps {
  job: Job;
}

export default function JobCard({ job }: JobCardProps) {
  return (
    <article className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-6 text-foreground transition-colors hover:border-primary/50">
      <h2 className="text-xl font-semibold tracking-tight transition-colors group-hover:text-primary">
        {job.title}
      </h2>

      <p className="mt-1 text-sm text-muted">
        {job.company}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted">
        <span>{job.location}</span>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium capitalize text-primary">
            {job.employmentType}
        </span>
        <span className="font-medium text-foreground">{job.salary || "Salary not disclosed"}</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {job.skills.map((skill, index) => (
          <span
            key={`${skill}-${index}`}
            className="rounded-md border border-border bg-background px-3 py-1 text-xs font-medium text-muted"
          >
            {skill}
          </span>
        ))}
      </div>

      <p className="mt-4 mb-6 line-clamp-2 text-sm leading-relaxed text-muted">
        {job.description}
      </p>

      <Link
        href={`/jobs/${job._id}`}
        className="mt-auto flex items-center justify-between border-t border-border pt-4 text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
      >
        View Details<span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}