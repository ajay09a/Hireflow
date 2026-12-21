import { Router } from "express";
import protect from "../middleware/auth.middleware.js";
import restrictTo from "../middleware/role.middleware.js";
import { createJob, getAllJobs, getJobById, updateJob, deleteJob, getMyJobsController, getMyJobByIdController } from "../controllers/job.controller.js";

const router = Router();

/**
 * @swagger
 * /jobs:
 *   get:
 *     summary: Get all open jobs
 *     description: Retrieve available jobs with search, filtering and pagination.
 *     tags: [Jobs]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *       - in: query
 *         name: search
 *         description: Search by job title or company
 *         schema:
 *           type: string
 *           example: Developer
 *       - in: query
 *         name: location
 *         schema:
 *           type: string
 *           example: Gurugram
 *       - in: query
 *         name: employmentType
 *         schema:
 *           type: string
 *           enum: [full-time, part-time, internship, contract]
 *     responses:
 *       200:
 *         description: Jobs retrieved successfully
 *       400:
 *         description: Invalid query parameters
 *       429:
 *         description: Too many requests
 */
router.get("/", getAllJobs);

/**
 * @swagger
 * /jobs/my:
 *   get:
 *     summary: Get all jobs owned by the authenticated recruiter
 *     description: Returns both open and closed jobs.
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Jobs retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Recruiter access required
 *       429:
 *         description: Too many requests
 */
router.get("/my", protect, restrictTo("recruiter"), getMyJobsController);


/**
 * @swagger
 * /jobs/my/{id}:
 *   get:
 *     summary: Get a job owned by the authenticated recruiter
 *     description: Supports both open and closed jobs.
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Job retrieved successfully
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
router.get("/my/:id", protect, restrictTo("recruiter"), getMyJobByIdController);

/**
 * @swagger
 * /jobs/{id}:
 *   get:
 *     summary: Get an open job by ID
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: MongoDB job ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Job retrieved successfully
 *       400:
 *         description: Invalid job ID
 *       404:
 *         description: Job not found or closed
 *       429:
 *         description: Too many requests
 */
router.get("/:id", getJobById);


/**
 * @swagger
 * /jobs:
 *   post:
 *     summary: Create a new job
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateJob'
 *     responses:
 *       201:
 *         description: Job created successfully
 *       400:
 *         description: Invalid job data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Recruiter access required
 *       429:
 *         description: Too many requests
 */
router.post("/", protect, restrictTo("recruiter"), createJob);


/**
 * @swagger
 * /jobs/{id}:
 *   put:
 *     summary: Update an existing job
 *     description: Allows partial updates, including closing or reopening a job. Only the job owner can update it.
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateJob'
 *     responses:
 *       200:
 *         description: Job updated successfully
 *       400:
 *         description: Invalid job ID or input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Recruiter access required
 *       404:
 *         description: Job not found or not owned by recruiter
 *       429:
 *         description: Too many requests
 */
router.put("/:id", protect, restrictTo("recruiter"), updateJob);


/**
 * @swagger
 * /jobs/{id}:
 *   delete:
 *     summary: Close an existing job
 *     description: Performs a soft delete by changing the job status to closed.
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Job closed successfully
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
router.delete("/:id", protect, restrictTo("recruiter"), deleteJob);

export default router;