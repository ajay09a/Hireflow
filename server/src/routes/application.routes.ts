import { Router } from "express";
import protect from "../middleware/auth.middleware.js";
import restrictTo from "../middleware/role.middleware.js";
import { applyForJob, getMyApplications, getJobApplicants, updateApplicationStatus, getApplicationByJobController } from "../controllers/application.controller.js";

const router = Router();

router.post(
  "/jobs/:id",
  protect,
  restrictTo("candidate"),
  applyForJob
);

router.get(
  "/my",
  protect,
  restrictTo("candidate"),
  getMyApplications
);

router.get(
  "/jobs/:id/applicants",
  protect,
  restrictTo("recruiter"),
  getJobApplicants
);

router.patch(
  "/jobs/:jobId/applications/:applicationId/status",
  protect,
  restrictTo("recruiter"),
  updateApplicationStatus
);

router.get(
  "/jobs/:id/status",
  protect,
  restrictTo("candidate"),
  getApplicationByJobController
);

export default router;