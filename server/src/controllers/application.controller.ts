import { Request, Response, NextFunction } from "express";
import { applyForJobService, getMyApplicationsService } from "../services/application.service.js";
import AppError from "../utils/AppError.js";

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

    const { resume, coverLetter } = req.body;

    const application = await applyForJobService(candidateId, jobId, {
      resume,
      coverLetter,
    });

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