"use server";
import connectToDatabase from "@/lib/db";
import Goal from "@/models/Goal";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function getGoals() {
  try {
    const session = await auth();
    await connectToDatabase();
    const userId = session?.user?.id || "64b5f8e21a2b3c4d5e6f7g8h";
    const goals = await Goal.find({ userId }).sort({ targetDate: 1 });
    return JSON.parse(JSON.stringify(goals));
  } catch (error) {
    console.error("Failed to fetch goals (DB unavailable?):", error);
    return [];
  }
}

export async function createGoal(data: { title: string, type: string, targetDate: string }) {
  try {
    const session = await auth();
    await connectToDatabase();
    const userId = session?.user?.id || "64b5f8e21a2b3c4d5e6f7g8h";
    await Goal.create({ ...data, targetDate: new Date(data.targetDate), userId });
    revalidatePath("/goals");
    revalidatePath("/dashboard");
  } catch (error) {
    console.error("Failed to create goal:", error);
    throw new Error("Failed to create goal");
  }
}

export async function updateGoalProgress(id: string, progress: number) {
  try {
    await connectToDatabase();
    let isCompleted = false;
    if (progress >= 100) isCompleted = true;
    await Goal.findByIdAndUpdate(id, { progress, isCompleted });
    revalidatePath("/goals");
    revalidatePath("/dashboard");
  } catch (error) {
    console.error("Failed to update goal progress:", error);
    throw new Error("Failed to update goal progress");
  }
}
