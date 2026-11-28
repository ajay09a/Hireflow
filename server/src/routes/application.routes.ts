import { Router } from "express";
import protect from "../middleware/auth.middleware.js";
import restrictTo from "../middleware/role.middleware.js";
import { applyForJob, getMyApplications } from "../controllers/application.controller.js";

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

export default router;