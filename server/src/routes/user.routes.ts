import { Router } from "express";
import protect from "../middleware/auth.middleware.js";
import { getMyProfile } from "../controllers/user.controller.js";
import restrictTo from "../middleware/role.middleware.js";

const router = Router();

/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Get the authenticated user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *       401:
 *         description: Missing or invalid access token
 *       404:
 *         description: User not found
 */
router.get("/me", protect, getMyProfile);

/**
 * @swagger
 * /users/recruiter-dashboard:
 *   get:
 *     summary: Verify recruiter-only access
 *     description: Accessible only to authenticated recruiters.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Recruiter access granted
 *       401:
 *         description: Missing or invalid access token
 *       403:
 *         description: Access denied for non-recruiters
 */
router.get(
  "/recruiter-dashboard",
  protect,
  restrictTo("recruiter"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome, recruiter!",
    });
  }
);

export default router;