import Job, { IJob } from "../models/job.model.js";
import mongoose from "mongoose";
import AppError from "../utils/AppError.js";

interface CreateJobInput {
  title: string;
  description: string;
  company: string;
  location: string;
  employmentType: "full-time" | "part-time" | "internship" | "contract";
  salary?: string | undefined;
  skills?: string[] | undefined;
}

export const createJobService = async (
  data: CreateJobInput,
  recruiterId: string
) => {
  const job = await Job.create({
    title: data.title,
    description: data.description,
    company: data.company,
    location: data.location,
    employmentType: data.employmentType,
    ...(data.salary !== undefined && { salary: data.salary }),
    ...(data.skills !== undefined && { skills: data.skills }),
    recruiter: new mongoose.Types.ObjectId(recruiterId),
    });

  return job;
};

interface JobFilters {
  search?: string;
  location?: string;
  employmentType?: IJob["employmentType"];
}

const escapeRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

export const getAllJobsService = async (
    page: number,
    limit: number,
    filters: JobFilters = {}
) => {
    const skip = (page - 1) * limit;

    const query: mongoose.QueryFilter<IJob> = {
        status: "open",
    };

    if (filters.search) {
        const search = escapeRegex(filters.search);
        query.$or = [
            { title: { $regex: search, $options: "i" } },
            { company: { $regex: search, $options: "i" } },
        ];
    }

    if (filters.location) {
        query.location = {
            $regex: escapeRegex(filters.location),
            $options: "i",
        };
    }

    if (filters.employmentType) {
        query.employmentType = filters.employmentType;
    }

    const [jobs, totalJobs] = await Promise.all([
        Job.find(query)
        .populate("recruiter", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

        Job.countDocuments(query)
    ]);

    return {
        jobs,
        totalJobs,
        currentPage: page,
        totalPages: Math.ceil(totalJobs / limit),
    };
};

export const getJobByIdService = async (jobId: string) => {
  const job = await Job.findOne({
    _id: jobId,
    status: "open",
  }).populate("recruiter", "name email");

  if (!job) {
    throw new AppError("Job not found", 404);
  }

  return job;
};

export const updateJobService = async (
  jobId: string,
  recruiterId: string,
  data: Partial<{
    title: string | undefined;
    description: string | undefined;
    company: string | undefined;
    location: string | undefined;
    employmentType: IJob["employmentType"] | undefined;
    salary: string | undefined;
    skills: string[] | undefined;
    status: IJob["status"] | undefined;
  }>
) => {
  const job = await Job.findOneAndUpdate(
    {
      _id: jobId,
      recruiter: recruiterId,
    },
    data,
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (!job) {
    throw new AppError("Job not found or you are not authorized to update it", 404);
  }

  return job;
};

export const deleteJobService = async (
  jobId: string,
  recruiterId: string
) => {
  const job = await Job.findOneAndUpdate(
    {
      _id: jobId,
      recruiter: recruiterId,
    },
    {
      status: "closed",
    },
    {
      returnDocument: "after",
    }
  );

  if (!job) {
    throw new AppError(
      "Job not found or you are not authorized to delete it",
      404
    );
  }

  return job;
};

export const getMyJobs = async (recruiterId: string) => {
  return Job.find({ recruiter: recruiterId })
    .sort({ createdAt: -1 });
};

export const getMyJobById = async (
  jobId: string,
  recruiterId: string
) => {
  const job = await Job.findOne({
    _id: jobId,
    recruiter: recruiterId,
  });

  if (!job) {
    throw new AppError("Job not found", 404);
  }

  return job;
};