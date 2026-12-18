import { Router } from "express";
import {
  getHabits,
  createHabit,
  toggleHabitCompletion,
  deleteHabit,
} from "../controllers/habitController";
import { protect } from "../middleware/auth";

const router = Router();

router.use(protect);

router.route("/")
  .get(getHabits)
  .post(createHabit);

router.route("/:id/toggle")
  .patch(toggleHabitCompletion);

router.route("/:id")
  .delete(deleteHabit);

export default router;
