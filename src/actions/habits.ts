"use server";
import connectToDatabase from "@/lib/db";
import Habit from "@/models/Habit";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function getHabits() {
  try {
    const session = await auth();
    await connectToDatabase();
    const userId = session?.user?.id || "64b5f8e21a2b3c4d5e6f7g8h";
    const habits = await Habit.find({ userId }).sort({ createdAt: -1 });
    return JSON.parse(JSON.stringify(habits));
  } catch (error) {
    console.error("Failed to fetch habits (DB unavailable?):", error);
    return [];
  }
}

export async function createHabit(title: string) {
  try {
    const session = await auth();
    await connectToDatabase();
    const userId = session?.user?.id || "64b5f8e21a2b3c4d5e6f7g8h";
    await Habit.create({ title, userId });
    revalidatePath("/habits");
    revalidatePath("/dashboard");
  } catch (error) {
    console.error("Failed to create habit:", error);
    throw new Error("Failed to create habit");
  }
}

export async function toggleHabitCompletion(habitId: string) {
  await connectToDatabase();
  const habit = await Habit.findById(habitId);
  if (!habit) return;
  
  const today = new Date().setHours(0, 0, 0, 0);
  const completions = habit.completions.map((d: Date) => new Date(d).setHours(0, 0, 0, 0));
  
  if (completions.includes(today)) {
    habit.completions = habit.completions.filter((d: Date) => new Date(d).setHours(0, 0, 0, 0) !== today);
    habit.streak = Math.max(0, habit.streak - 1);
  } else {
    habit.completions.push(new Date());
    habit.streak += 1;
  }
  
  await habit.save();
  revalidatePath("/habits");
  revalidatePath("/dashboard");
}
