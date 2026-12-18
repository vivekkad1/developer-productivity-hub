import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import LearningGoal from "../models/LearningGoal";
import { persistentStore } from "../utils/persistentStore";

// @desc    Get all learning goals for current user
// @route   GET /api/learning
export const getLearningGoals = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    try {
      const learningGoals = await LearningGoal.find({ userId }).sort({ createdAt: -1 });
      if (learningGoals && learningGoals.length > 0) {
        res.json({ success: true, data: learningGoals });
        return;
      }
    } catch (dbErr) {
      console.warn("[MongoDB Offline] getLearningGoals using persistent disk store");
    }

    const data = persistentStore.getLearning(userId?.toString());
    res.json({ success: true, data });
  } catch (error: any) {
    const data = persistentStore.getLearning(req.user?._id?.toString());
    res.json({ success: true, data });
  }
};

// @desc    Create a new learning goal
// @route   POST /api/learning
export const createLearningGoal = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { title, targetDate } = req.body;

    if (!title || !targetDate) {
      res.status(400).json({ success: false, message: "Title and target date are required" });
      return;
    }

    try {
      const learningGoal = await LearningGoal.create({
        title,
        targetDate: new Date(targetDate),
        progress: 0,
        status: "Not Started",
        userId,
      });
      persistentStore.saveLearning(learningGoal.toObject ? learningGoal.toObject() : learningGoal);
      res.status(201).json({ success: true, data: learningGoal });
      return;
    } catch (dbErr) {
      console.warn("[MongoDB Offline] createLearningGoal using persistent disk store");
    }

    const parsedTargetDate = targetDate && !isNaN(new Date(targetDate).getTime())
      ? new Date(targetDate).toISOString()
      : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

    const newLearning = {
      _id: "learning-" + Date.now(),
      title,
      targetDate: parsedTargetDate,
      progress: 0,
      status: "Not Started",
      userId: userId?.toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    persistentStore.saveLearning(newLearning);
    res.status(201).json({ success: true, data: newLearning });
  } catch (error: any) {
    console.error("Create Learning Goal Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to create learning goal" });
  }
};

// @desc    Update learning goal progress and status
// @route   PATCH /api/learning/:id/progress
export const updateLearningProgress = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { progress } = req.body;
    const userId = req.user?._id;

    try {
      const learningGoal = await LearningGoal.findOne({ _id: id, userId });
      if (learningGoal) {
        const clampedProgress = Math.min(100, Math.max(0, Number(progress) || 0));
        learningGoal.progress = clampedProgress;

        if (clampedProgress === 0) {
          learningGoal.status = "Not Started";
        } else if (clampedProgress >= 100) {
          learningGoal.status = "Completed";
        } else {
          learningGoal.status = "In Progress";
        }

        const updated = await learningGoal.save();
        persistentStore.updateLearning(id, {
          progress: clampedProgress,
          status: learningGoal.status,
        });
        res.json({ success: true, data: updated });
        return;
      }
    } catch (dbErr) {
      console.warn("[MongoDB Offline] updateLearningProgress using persistent disk store");
    }

    const clamped = Math.min(100, Math.max(0, Number(progress) || 0));
    const status = clamped === 0 ? "Not Started" : clamped >= 100 ? "Completed" : "In Progress";
    const updated = persistentStore.updateLearning(id, {
      progress: clamped,
      status,
    });
    if (updated) {
      res.json({ success: true, data: updated });
      return;
    }

    res.status(404).json({ success: false, message: "Learning goal not found" });
  } catch (error: any) {
    console.error("Update Learning Goal Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to update learning goal" });
  }
};

// @desc    Delete learning goal
// @route   DELETE /api/learning/:id
export const deleteLearningGoal = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    try {
      const learningGoal = await LearningGoal.findOneAndDelete({ _id: id, userId });
      if (learningGoal) {
        persistentStore.deleteLearning(id);
        res.json({ success: true, message: "Learning goal deleted successfully" });
        return;
      }
    } catch (dbErr) {
      console.warn("[MongoDB Offline] deleteLearningGoal from persistent disk store");
    }

    persistentStore.deleteLearning(id);
    res.json({ success: true, message: "Learning goal deleted successfully" });
  } catch (error: any) {
    console.error("Delete Learning Goal Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to delete learning goal" });
  }
};
