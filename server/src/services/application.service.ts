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

export const getJobApplicantsService = async (
  jobId: string,
  recruiterId: string
) => {
  const job = await Job.findOne({
    _id: jobId,
    recruiter: recruiterId,
  });

  if (!job) {
    throw new AppError("Job not found or you are not authorized", 404);
  }

  const applications = await Application.find({ job: jobId })
    .populate("candidate", "name email")
    .sort({ appliedAt: -1 });

  return applications;
};

export const updateApplicationStatusService = async (
  applicationId: string,
  jobId: string,
  recruiterId: string,
  status: "reviewing" | "shortlisted" | "rejected" | "hired"
) => {
  const job = await Job.findOne({
    _id: jobId,
    recruiter: recruiterId,
  });

  if (!job) {
    throw new AppError("Job not found or you are not authorized", 404);
  }

  const application = await Application.findOneAndUpdate(
    { _id: applicationId, job: jobId },
    { status },
    { returnDocument: "after", runValidators: true }
  );

  if (!application) {
    throw new AppError("Application not found", 404);
  }

  return application;
};

export const getApplicationByJobService = async (
  jobId: string,
  candidateId: string
) => {
  return Application.findOne({
    job: jobId,
    candidate: candidateId,
  }).select("_id status appliedAt");
};