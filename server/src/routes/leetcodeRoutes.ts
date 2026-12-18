import { Router } from "express";
import { getLeetCodeStats } from "../controllers/leetcodeController";

const router = Router();

router.get("/stats/:username", getLeetCodeStats);

export default router;
