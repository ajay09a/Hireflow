import { Router } from "express";
import { registerUser, loginUser, refresh, logout } from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/refresh", refresh);
router.post("/logout", logout);

export default router;