import Link from "next/link";
import type { Job } from "@/types/job.types";

interface JobCardProps {
  job: Job;
}

export default function JobCard({ job }: JobCardProps) {
  return (
    <article className="rounded-xl border bg-white p-6 text-gray-900 transition hover:shadow-md">
      <h2 className="text-xl font-semibold">
        {job.title}
      </h2>

      <p className="mt-1 text-gray-600">
        {job.company}
      </p>

      <div className="mt-4 flex flex-wrap gap-3 text-sm text-gray-600">
        <span>{job.location}</span>
        <span className="capitalize">{job.employmentType}</span>
        <span>{job.salary || "Salary not disclosed"}</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {job.skills.map((skill, index) => (
          <span
            key={`${skill}-${index}`}
            className="rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700"
          >
            {skill}
          </span>
        ))}
      </div>

      <p className="mt-4 line-clamp-2 text-sm text-gray-600">
        {job.description}
      </p>

      <Link
        href={`/jobs/${job._id}`}
        className="mt-5 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        View Details
      </Link>
    </article>
  );
}