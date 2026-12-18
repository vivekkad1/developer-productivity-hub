import { Router } from "express";
import {
  getGoals,
  createGoal,
  updateGoalProgress,
  deleteGoal,
} from "../controllers/goalController";
import { protect } from "../middleware/auth";

const router = Router();

router.use(protect);

router.route("/")
  .get(getGoals)
  .post(createGoal);

router.route("/:id/progress")
  .patch(updateGoalProgress);

router.route("/:id")
  .delete(deleteGoal);

export default router;
