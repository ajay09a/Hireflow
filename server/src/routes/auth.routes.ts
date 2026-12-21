import { Router } from "express";
import { registerUser, loginUser, refresh, logout } from "../controllers/auth.controller.js";

const router = Router();

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new candidate
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Test Candidate
 *               email:
 *                 type: string
 *                 format: email
 *                 example: candidate@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *                 example: Test@12345
 *     responses:
 *       201:
 *         description: Candidate registered successfully
 *       400:
 *         description: Invalid input
 *       409:
 *         description: Email already registered
 *       429:
 *         description: Too many requests
 */
router.post("/register", registerUser);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Authenticate a user
 *     description: Returns a JWT access token and sets an HTTP-only refresh token cookie.
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: candidate@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: Test@12345
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Invalid credentials
 *       429:
 *         description: Too many requests
 */
router.post("/login", loginUser);

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Refresh the access token
 *     description: Uses the HTTP-only refresh token cookie to issue a new access token and rotate the refresh token.
 *     tags: [Authentication]
 *     responses:
 *       200:
 *         description: Token refreshed successfully
 *       401:
 *         description: Missing, invalid or expired refresh token
 *       429:
 *         description: Too many requests
 */
router.post("/refresh", refresh);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Log out the current user
 *     description: Invalidates the refresh session and clears the refresh token cookie.
 *     tags: [Authentication]
 *     responses:
 *       200:
 *         description: Logout successful
 *       429:
 *         description: Too many requests
 */
router.post("/logout", logout);

export default router;