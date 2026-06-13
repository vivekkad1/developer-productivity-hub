"use server";
import connectToDatabase from "@/lib/db";
import LearningGoal from "@/models/LearningGoal";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function getLearningGoals() {
  try {
    const session = await auth();
    await connectToDatabase();
    const userId = session?.user?.id || "64b5f8e21a2b3c4d5e6f7g8h";
    const goals = await LearningGoal.find({ userId }).sort({ createdAt: -1 });
    return JSON.parse(JSON.stringify(goals));
  } catch (error) {
    console.error("Failed to fetch learning goals (DB unavailable?):", error);
    return [];
  }
}

export async function createLearningGoal(data: { title: string, targetDate: string }) {
  try {
    const session = await auth();
    await connectToDatabase();
    const userId = session?.user?.id || "64b5f8e21a2b3c4d5e6f7g8h";
    await LearningGoal.create({ ...data, targetDate: new Date(data.targetDate), userId });
    revalidatePath("/learning");
  } catch (error) {
    console.error("Failed to create learning goal:", error);
    throw new Error("Failed to create learning goal");
  }
}

export async function updateLearningProgress(id: string, progress: number) {
  try {
    await connectToDatabase();
    let status = "In Progress";
    if (progress === 0) status = "Not Started";
    if (progress >= 100) status = "Completed";
    await LearningGoal.findByIdAndUpdate(id, { progress, status });
    revalidatePath("/learning");
  } catch (error) {
    console.error("Failed to update learning progress:", error);
    throw new Error("Failed to update learning progress");
  }
}
