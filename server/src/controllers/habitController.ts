import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import Habit from "../models/Habit";
import { persistentStore } from "../utils/persistentStore";

// @desc    Get all habits for current user
// @route   GET /api/habits
export const getHabits = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    try {
      const habits = await Habit.find({ userId }).sort({ createdAt: -1 });
      if (habits && habits.length > 0) {
        res.json({ success: true, data: habits });
        return;
      }
    } catch (dbErr) {
      console.warn("[MongoDB Offline] getHabits using persistent disk store");
    }

    const data = persistentStore.getHabits(userId?.toString());
    res.json({ success: true, data });
  } catch (error: any) {
    const data = persistentStore.getHabits(req.user?._id?.toString());
    res.json({ success: true, data });
  }
};

// @desc    Create a new habit
// @route   POST /api/habits
export const createHabit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { title } = req.body;

    if (!title) {
      res.status(400).json({ success: false, message: "Habit title is required" });
      return;
    }

    try {
      const habit = await Habit.create({
        title,
        userId,
        streak: 0,
        completions: [],
      });
      persistentStore.saveHabit(habit.toObject ? habit.toObject() : habit);
      res.status(201).json({ success: true, data: habit });
      return;
    } catch (dbErr) {
      console.warn("[MongoDB Offline] createHabit using persistent disk store");
    }

    const newHabit = {
      _id: "habit-" + Date.now(),
      title,
      streak: 0,
      completions: [],
      userId: userId?.toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    persistentStore.saveHabit(newHabit);
    res.status(201).json({ success: true, data: newHabit });
  } catch (error: any) {
    console.error("Create Habit Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to create habit" });
  }
};

// @desc    Toggle habit completion for today and update streak
// @route   PATCH /api/habits/:id/toggle
export const toggleHabitCompletion = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    try {
      const habit = await Habit.findOne({ _id: id, userId });
      if (habit) {
        const todayStart = new Date().setHours(0, 0, 0, 0);
        const existingIndex = habit.completions.findIndex(
          (d: Date) => new Date(d).setHours(0, 0, 0, 0) === todayStart
        );

        if (existingIndex > -1) {
          habit.completions.splice(existingIndex, 1);
          habit.streak = Math.max(0, habit.streak - 1);
        } else {
          habit.completions.push(new Date());
          habit.streak += 1;
        }

        const updatedHabit = await habit.save();
        persistentStore.updateHabit(id, {
          completions: updatedHabit.completions,
          streak: updatedHabit.streak,
        });
        res.json({ success: true, data: updatedHabit });
        return;
      }
    } catch (dbErr) {
      console.warn("[MongoDB Offline] toggleHabit using persistent disk store");
    }

    const habits = persistentStore.getHabits(userId?.toString());
    const habitIndex = habits.findIndex((h) => h._id === id);
    if (habitIndex > -1) {
      const habit = habits[habitIndex];
      const todayStart = new Date().setHours(0, 0, 0, 0);
      const completions = habit.completions || [];
      const existingIndex = completions.findIndex(
        (d: string) => new Date(d).setHours(0, 0, 0, 0) === todayStart
      );

      if (existingIndex > -1) {
        completions.splice(existingIndex, 1);
        habit.streak = Math.max(0, habit.streak - 1);
      } else {
        completions.push(new Date().toISOString());
        habit.streak += 1;
      }
      habit.completions = completions;
      persistentStore.updateHabit(id, habit);
      res.json({ success: true, data: habit });
      return;
    }

    res.status(404).json({ success: false, message: "Habit not found" });
  } catch (error: any) {
    console.error("Toggle Habit Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to toggle habit" });
  }
};

// @desc    Delete habit
// @route   DELETE /api/habits/:id
export const deleteHabit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    try {
      const habit = await Habit.findOneAndDelete({ _id: id, userId });
      if (habit) {
        persistentStore.deleteHabit(id);
        res.json({ success: true, message: "Habit deleted successfully" });
        return;
      }
    } catch (dbErr) {
      console.warn("[MongoDB Offline] deleteHabit from persistent disk store");
    }

    persistentStore.deleteHabit(id);
    res.json({ success: true, message: "Habit deleted successfully" });
  } catch (error: any) {
    console.error("Delete Habit Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to delete habit" });
  }
};
