import { Router } from "express";
import {
  getLearningGoals,
  createLearningGoal,
  updateLearningProgress,
  deleteLearningGoal,
} from "../controllers/learningController";
import { protect } from "../middleware/auth";

const router = Router();

router.use(protect);

router.route("/")
  .get(getLearningGoals)
  .post(createLearningGoal);

router.route("/:id/progress")
  .patch(updateLearningProgress);

router.route("/:id")
  .delete(deleteLearningGoal);

export default router;
