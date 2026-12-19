import { Request, Response, NextFunction } from "express";
import { applyForJobService, getMyApplicationsService, getJobApplicantsService, updateApplicationStatusService, getApplicationByJobService } from "../services/application.service.js";
import AppError from "../utils/AppError.js";
import { applyForJobSchema, updateApplicationStatusSchema } from "../validations/application.validation.js";
import validateId from "../utils/validateId.js";

export const applyForJob = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const candidateId = req.user?.userId;
    const jobId = req.params.id;

    if (!candidateId) {
      throw new AppError("Authentication required", 401);
    }

    if (typeof jobId !== "string") {
      throw new AppError("Invalid job ID", 400);
    }
    validateId(jobId);

    const validatedData = applyForJobSchema.safeParse(req.body);

    if (!validatedData.success) {
        res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: validatedData.error.issues,
        });
        return;
    }

    const application = await applyForJobService(
        candidateId,
        jobId,
        validatedData.data
    );

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyApplications = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const candidateId = req.user?.userId;

    if (!candidateId) {
      throw new AppError("Authentication required", 401);
    }

    const applications = await getMyApplicationsService(candidateId);

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

export const getJobApplicants = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const recruiterId = req.user?.userId;
    const jobId = req.params.id;

    if (!recruiterId) {
      throw new AppError("Authentication required", 401);
    }

    if (typeof jobId !== "string") {
      throw new AppError("Invalid job ID", 400);
    }
    validateId(jobId);

    const applications = await getJobApplicantsService(
      jobId,
      recruiterId
    );

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

export const updateApplicationStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const recruiterId = req.user?.userId;
    const jobId = req.params.jobId;
    const applicationId = req.params.applicationId;

    if (!recruiterId) {
      throw new AppError("Authentication required", 401);
    }

    if (
      typeof jobId !== "string" ||
      typeof applicationId !== "string"
    ) {
      throw new AppError("Invalid IDs", 400);
    }
    validateId(jobId);
    validateId(applicationId);

    const validatedData = updateApplicationStatusSchema.safeParse(req.body);

    if (!validatedData.success) {
    res.status(400).json({
        success: false,
        message: "Invalid application status",
        errors: validatedData.error.issues,
    });
    return;
    }

    const { status } = validatedData.data;

    const application = await updateApplicationStatusService(
      applicationId,
      jobId,
      recruiterId,
      status
    );

    res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

export const getApplicationByJobController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      throw new AppError("Invalid job ID", 400);
    }

    validateId(id);

    const candidateId = req.user?.userId;

    if (!candidateId) {
      throw new AppError("Authentication required", 401);
    }

    const application = await getApplicationByJobService(
      id,
      candidateId
    );

    res.status(200).json({
      success: true,
      hasApplied: application !== null,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};