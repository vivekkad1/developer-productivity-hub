import { Router } from "express";
import {
  getUserProfile,
  updateUserProfile,
  getPublicUserProfile,
  updateUserIntegrations,
  updateUserSettings,
  getCommunityUsers,
  toggleUserConnection,
  getUserConnections,
} from "../controllers/userController";
import { protect } from "../middleware/auth";

const router = Router();

router.use(protect);

router.get("/profile", getUserProfile);
router.put("/profile", updateUserProfile);
router.get("/community", getCommunityUsers);
router.post("/connect", toggleUserConnection);
router.get("/connections", getUserConnections);
router.get("/public/:idOrHandle", getPublicUserProfile);
router.put("/integrations", updateUserIntegrations);
router.put("/settings", updateUserSettings);

export default router;
