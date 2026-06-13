"use server";
import connectToDatabase from "@/lib/db";
import Task from "@/models/Task";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function getTasks() {
  try {
    const session = await auth();
    // if (!session?.user) return []; // Uncomment when Auth is fully active
    await connectToDatabase();
    // Fake userId for local dev if no session
    const userId = session?.user?.id || "64b5f8e21a2b3c4d5e6f7g8h";
    const tasks = await Task.find({ userId }).sort({ createdAt: -1 });
    return JSON.parse(JSON.stringify(tasks));
  } catch (error) {
    console.error("Failed to fetch tasks (DB unavailable?):", error);
    return [];
  }
}

export async function createTask(data: { title: string, priority: string, category: string }) {
  try {
    const session = await auth();
    await connectToDatabase();
    const userId = session?.user?.id || "64b5f8e21a2b3c4d5e6f7g8h";
    await Task.create({ ...data, userId });
    revalidatePath("/tasks");
    revalidatePath("/dashboard");
  } catch (error) {
    console.error("Failed to create task:", error);
    throw new Error("Failed to create task");
  }
}

export async function toggleTaskComplete(taskId: string, isCompleted: boolean) {
  try {
    await connectToDatabase();
    await Task.findByIdAndUpdate(taskId, { isCompleted });
    revalidatePath("/tasks");
    revalidatePath("/dashboard");
  } catch (error) {
    console.error("Failed to toggle task:", error);
    throw new Error("Failed to update task");
  }
}

export async function deleteTask(taskId: string) {
  try {
    await connectToDatabase();
    await Task.findByIdAndDelete(taskId);
    revalidatePath("/tasks");
    revalidatePath("/dashboard");
  } catch (error) {
    console.error("Failed to delete task:", error);
    throw new Error("Failed to delete task");
  }
}
