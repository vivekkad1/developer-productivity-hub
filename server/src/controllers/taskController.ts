import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import Task from "../models/Task";
import { persistentStore } from "../utils/persistentStore";

// @desc    Get all tasks for current user
// @route   GET /api/tasks
export const getTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    try {
      const tasks = await Task.find({ userId }).sort({ createdAt: -1 });
      if (tasks && tasks.length > 0) {
        res.json({ success: true, data: tasks });
        return;
      }
    } catch (dbErr) {
      console.warn("[MongoDB Offline] getTasks using persistent disk store");
    }

    const data = persistentStore.getTasks(userId?.toString());
    res.json({ success: true, data });
  } catch (error: any) {
    const data = persistentStore.getTasks(req.user?._id?.toString());
    res.json({ success: true, data });
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { title, priority, category } = req.body;

    if (!title) {
      res.status(400).json({ success: false, message: "Task title is required" });
      return;
    }

    try {
      const task = await Task.create({
        title,
        priority: priority || "Medium",
        category: category || "Work",
        userId,
      });
      persistentStore.saveTask(task.toObject ? task.toObject() : task);
      res.status(201).json({ success: true, data: task });
      return;
    } catch (dbErr) {
      console.warn("[MongoDB Offline] createTask saving to persistent disk store");
    }

    const newTask = {
      _id: "task-" + Date.now(),
      title,
      priority: priority || "Medium",
      category: category || "Work",
      isCompleted: false,
      userId: userId?.toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    persistentStore.saveTask(newTask);
    res.status(201).json({ success: true, data: newTask });
  } catch (error: any) {
    console.error("Create Task Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to create task" });
  }
};

// @desc    Update task (completion, title, priority, category)
// @route   PUT /api/tasks/:id
export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    try {
      const task = await Task.findOne({ _id: id, userId });
      if (task) {
        const { title, priority, category, isCompleted } = req.body;
        if (typeof title !== "undefined") task.title = title;
        if (typeof priority !== "undefined") task.priority = priority;
        if (typeof category !== "undefined") task.category = category;
        if (typeof isCompleted !== "undefined") task.isCompleted = isCompleted;

        const updatedTask = await task.save();
        persistentStore.updateTask(id, req.body);
        res.json({ success: true, data: updatedTask });
        return;
      }
    } catch (dbErr) {
      console.warn("[MongoDB Offline] updateTask using persistent disk store");
    }

    const updated = persistentStore.updateTask(id, req.body);
    if (updated) {
      res.json({ success: true, data: updated });
      return;
    }

    res.status(404).json({ success: false, message: "Task not found" });
  } catch (error: any) {
    console.error("Update Task Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to update task" });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    try {
      const task = await Task.findOneAndDelete({ _id: id, userId });
      if (task) {
        persistentStore.deleteTask(id);
        res.json({ success: true, message: "Task deleted successfully" });
        return;
      }
    } catch (dbErr) {
      console.warn("[MongoDB Offline] deleteTask from persistent disk store");
    }

    persistentStore.deleteTask(id);
    res.json({ success: true, message: "Task deleted successfully" });
  } catch (error: any) {
    console.error("Delete Task Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to delete task" });
  }
};
