import { Router } from "express";
import authRoutes from "./authRoutes";
import taskRoutes from "./taskRoutes";
import habitRoutes from "./habitRoutes";
import goalRoutes from "./goalRoutes";
import learningRoutes from "./learningRoutes";
import userRoutes from "./userRoutes";
import githubRoutes from "./githubRoutes";
import leetcodeRoutes from "./leetcodeRoutes";
import newsRoutes from "./newsRoutes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/tasks", taskRoutes);
router.use("/habits", habitRoutes);
router.use("/goals", goalRoutes);
router.use("/learning", learningRoutes);
router.use("/user", userRoutes);
router.use("/github", githubRoutes);
router.use("/leetcode", leetcodeRoutes);
router.use("/news", newsRoutes);

export default router;
