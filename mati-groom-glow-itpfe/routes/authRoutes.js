import { Router } from "express";
import { register, login, logout, me, updateProfile } from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();
router.post("/auth/register", register);
router.post("/auth/login", login);
router.post("/auth/logout", requireAuth, logout);
router.get("/auth/me", me);
router.get("/users/me", requireAuth, me);
router.put("/users/me", requireAuth, updateProfile);
export default router;
