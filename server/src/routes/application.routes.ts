import { Router } from "express";
import protect from "../middleware/auth.middleware.js";
import restrictTo from "../middleware/role.middleware.js";
import { applyForJob, getMyApplications, getJobApplicants, updateApplicationStatus, getApplicationByJobController } from "../controllers/application.controller.js";

const router = Router();


/**
 * @swagger
 * /applications/jobs/{id}:
 *   post:
 *     summary: Apply for a job
 *     description: Only candidates can apply for open jobs.
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Job ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               resume:
 *                 type: string
 *                 format: uri
 *                 example: https://example.com/resume.pdf
 *               coverLetter:
 *                 type: string
 *                 maxLength: 2000
 *                 example: I am interested in this position.
 *     responses:
 *       201:
 *         description: Application submitted successfully
 *       400:
 *         description: Invalid input or job ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Candidate access required
 *       404:
 *         description: Job not found or closed
 *       409:
 *         description: Already applied for this job
 *       429:
 *         description: Too many requests
 */
router.post(
  "/jobs/:id",
  protect,
  restrictTo("candidate"),
  applyForJob
);


/**
 * @swagger
 * /applications/my:
 *   get:
 *     summary: Get the authenticated candidate's applications
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Applications retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Candidate access required
 *       429:
 *         description: Too many requests
 */
router.get(
  "/my",
  protect,
  restrictTo("candidate"),
  getMyApplications
);


/**
 * @swagger
 * /applications/jobs/{id}/applicants:
 *   get:
 *     summary: Get applicants for a job
 *     description: Only the recruiter who owns the job can view its applicants.
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Job ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Applicants retrieved successfully
 *       400:
 *         description: Invalid job ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Recruiter access required
 *       404:
 *         description: Job not found or not owned by recruiter
 *       429:
 *         description: Too many requests
 */
router.get(
  "/jobs/:id/applicants",
  protect,
  restrictTo("recruiter"),
  getJobApplicants
);



/**
 * @swagger
 * /applications/jobs/{jobId}/applications/{applicationId}/status:
 *   patch:
 *     summary: Update an application's status
 *     description: Only the recruiter who owns the job can update its applications.
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: applicationId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [reviewing, shortlisted, rejected, hired]
 *                 example: shortlisted
 *     responses:
 *       200:
 *         description: Application status updated successfully
 *       400:
 *         description: Invalid ID or status
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Recruiter access required
 *       404:
 *         description: Job or application not found
 *       429:
 *         description: Too many requests
 */
router.patch(
  "/jobs/:jobId/applications/:applicationId/status",
  protect,
  restrictTo("recruiter"),
  updateApplicationStatus
);


/**
 * @swagger
 * /applications/jobs/{id}/status:
 *   get:
 *     summary: Check whether the candidate has applied for a job
 *     description: Returns the application status if the candidate has already applied.
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Job ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Application information retrieved successfully
 *       400:
 *         description: Invalid job ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Candidate access required
 *       429:
 *         description: Too many requests
 */
router.get(
  "/jobs/:id/status",
  protect,
  restrictTo("candidate"),
  getApplicationByJobController
);

export default router;