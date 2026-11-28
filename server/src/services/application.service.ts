import Application from "../models/application.model.js";
import Job from "../models/job.model.js";
import AppError from "../utils/AppError.js";

export const applyForJobService = async (
  candidateId: string,
  jobId: string,
  data: {
    resume?: string | undefined;
    coverLetter?: string | undefined;
  }
) => {
  const job = await Job.findOne({
    _id: jobId,
    status: "open",
  });

  if (!job) {
    throw new AppError("Job not found or no longer accepting applications", 404);
  }

  const existingApplication = await Application.findOne({
    candidate: candidateId,
    job: jobId,
  });

  if (existingApplication) {
    throw new AppError("You have already applied for this job", 409);
  }

  const application = await Application.create({
    candidate: candidateId,
    job: jobId,
    ...(data.resume !== undefined && { resume: data.resume }),
    ...(data.coverLetter !== undefined && {
        coverLetter: data.coverLetter,
    }),
    });

  return application;
};

export const getMyApplicationsService = async (candidateId: string) => {
  const applications = await Application.find({
    candidate: candidateId,
  })
    .populate("job")
    .sort({ appliedAt: -1 });

  return applications;
};