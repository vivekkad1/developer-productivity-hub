"use server";
import connectToDatabase from "@/lib/db";
import User from "@/models/User";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function getUserProfile() {
  try {
    const session = await auth();
    await connectToDatabase();
    
    const userId = session?.user?.id || "64b5f8e21a2b3c4d5e6f7g8h";
    let user = await User.findById(userId);
    
    if (!user && !session?.user) {
      // Create a default user for local dev if it doesn't exist
      user = await User.create({
        _id: userId,
        name: "Dev Mode User",
        email: "dev@local.com",
      });
    }
    
    return user ? JSON.parse(JSON.stringify(user)) : null;
  } catch (error) {
    console.error("Failed to fetch user profile:", error);
    return null;
  }
}

export async function updateUserIntegration(data: { githubUsername?: string; leetcodeUsername?: string }) {
  try {
    const session = await auth();
    await connectToDatabase();
    
    const userId = session?.user?.id || "64b5f8e21a2b3c4d5e6f7g8h";
    
    await User.findByIdAndUpdate(
      userId,
      { $set: data },
      { new: true, upsert: true }
    );
    
    revalidatePath("/github");
    revalidatePath("/leetcode");
    return { success: true };
  } catch (error) {
    console.error("Failed to update user integration:", error);
    return { success: false, error: "Database update failed" };
  }
}
