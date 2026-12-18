import { Router } from "express";
import { getGitHubProfile, getGitHubRepos, getGitHubContributions } from "../controllers/githubController";

const router = Router();

router.get("/profile/:username", getGitHubProfile);
router.get("/repos/:username", getGitHubRepos);
router.get("/contributions/:username", getGitHubContributions);

export default router;
