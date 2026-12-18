import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import Goal from "../models/Goal";
import { persistentStore } from "../utils/persistentStore";

// @desc    Get all goals for current user
// @route   GET /api/goals
export const getGoals = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    try {
      const goals = await Goal.find({ userId }).sort({ targetDate: 1 });
      if (goals && goals.length > 0) {
        res.json({ success: true, data: goals });
        return;
      }
    } catch (dbErr) {
      console.warn("[MongoDB Offline] getGoals using persistent disk store");
    }

    const data = persistentStore.getGoals(userId?.toString());
    res.json({ success: true, data });
  } catch (error: any) {
    const data = persistentStore.getGoals(req.user?._id?.toString());
    res.json({ success: true, data });
  }
};

// @desc    Create a new goal
// @route   POST /api/goals
export const createGoal = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { title, type, targetDate } = req.body;

    if (!title || !targetDate) {
      res.status(400).json({ success: false, message: "Title and target date are required" });
      return;
    }

    try {
      const goal = await Goal.create({
        title,
        type: type || "Weekly",
        targetDate: new Date(targetDate),
        progress: 0,
        isCompleted: false,
        userId,
      });
      persistentStore.saveGoal(goal.toObject ? goal.toObject() : goal);
      res.status(201).json({ success: true, data: goal });
      return;
    } catch (dbErr) {
      console.warn("[MongoDB Offline] createGoal using persistent disk store");
    }

    const parsedTargetDate = targetDate && !isNaN(new Date(targetDate).getTime())
      ? new Date(targetDate).toISOString()
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const newGoal = {
      _id: "goal-" + Date.now(),
      title,
      type: type || "Weekly",
      targetDate: parsedTargetDate,
      progress: 0,
      isCompleted: false,
      userId: userId?.toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    persistentStore.saveGoal(newGoal);
    res.status(201).json({ success: true, data: newGoal });
  } catch (error: any) {
    console.error("Create Goal Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to create goal" });
  }
};

// @desc    Update goal progress
// @route   PATCH /api/goals/:id/progress
export const updateGoalProgress = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { progress } = req.body;
    const userId = req.user?._id;

    try {
      const goal = await Goal.findOne({ _id: id, userId });
      if (goal) {
        const clampedProgress = Math.min(100, Math.max(0, Number(progress) || 0));
        goal.progress = clampedProgress;
        goal.isCompleted = clampedProgress >= 100;

        const updatedGoal = await goal.save();
        persistentStore.updateGoal(id, {
          progress: clampedProgress,
          isCompleted: clampedProgress >= 100,
        });
        res.json({ success: true, data: updatedGoal });
        return;
      }
    } catch (dbErr) {
      console.warn("[MongoDB Offline] updateGoalProgress using persistent disk store");
    }

    const clamped = Math.min(100, Math.max(0, Number(progress) || 0));
    const updated = persistentStore.updateGoal(id, {
      progress: clamped,
      isCompleted: clamped >= 100,
    });
    if (updated) {
      res.json({ success: true, data: updated });
      return;
    }

    res.status(404).json({ success: false, message: "Goal not found" });
  } catch (error: any) {
    console.error("Update Goal Progress Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to update goal progress" });
  }
};

// @desc    Delete goal
// @route   DELETE /api/goals/:id
export const deleteGoal = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    try {
      const goal = await Goal.findOneAndDelete({ _id: id, userId });
      if (goal) {
        persistentStore.deleteGoal(id);
        res.json({ success: true, message: "Goal deleted successfully" });
        return;
      }
    } catch (dbErr) {
      console.warn("[MongoDB Offline] deleteGoal from persistent disk store");
    }

    persistentStore.deleteGoal(id);
    res.json({ success: true, message: "Goal deleted successfully" });
  } catch (error: any) {
    console.error("Delete Goal Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to delete goal" });
  }
};
