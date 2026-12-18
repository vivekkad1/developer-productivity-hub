import { Response } from "express";
import mongoose from "mongoose";
import { AuthRequest } from "../middleware/auth";
import User from "../models/User";
import UserSettings from "../models/UserSettings";
import { findInMemoryUserById, findInMemoryUserByEmail, saveInMemoryUser } from "../utils/userStore";
import { persistentStore } from "../utils/persistentStore";

const defaultSettings = {
  theme: "dark",
  notificationsEnabled: true,
};

// @desc    Get user profile and settings
// @route   GET /api/user/profile
export const getUserProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const userEmail = req.user?.email;

    if (!userId && !userEmail) {
      res.status(401).json({ success: false, message: "Not authorized" });
      return;
    }

    let user: any = null;

    if (mongoose.connection.readyState === 1) {
      try {
        const query = (userId && mongoose.isValidObjectId(userId))
          ? { _id: userId }
          : { email: userEmail?.toLowerCase().trim() };
        user = await User.findOne(query).select("-password");
      } catch (err) {
        console.warn("[MongoDB Profile Query Warn]:", err);
      }
    }

    if (!user) {
      user = (userId ? findInMemoryUserById(userId) : undefined) ||
        (userEmail ? findInMemoryUserByEmail(userEmail) : undefined) ||
        req.user;
    }

    if (!user) {
      res.status(404).json({ success: false, message: "User not found" });
      return;
    }

    let settings = defaultSettings;
    if (mongoose.connection.readyState === 1 && userId && mongoose.isValidObjectId(userId)) {
      try {
        const dbSettings = await UserSettings.findOne({ userId });
        if (dbSettings) settings = dbSettings;
      } catch {}
    } else if (userId) {
      settings = persistentStore.getSettings(userId.toString()) || defaultSettings;
    }

    res.json({ success: true, user, settings });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || "Failed to get user profile" });
  }
};

// @desc    Update user profile and career details
// @route   PUT /api/user/profile
export const updateUserProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const userEmail = req.user?.email;

    if (!userId && !userEmail) {
      res.status(401).json({ success: false, message: "Not authorized" });
      return;
    }

    const {
      name,
      jobRole,
      company,
      experience,
      resumeUrl,
      bio,
      location,
      website,
      skills,
      githubUsername,
      leetcodeUsername,
    } = req.body;

    let user: any = null;
    const updateFields: Record<string, any> = {};

    if (typeof name !== "undefined") updateFields.name = name.trim();
    if (typeof jobRole !== "undefined") updateFields.jobRole = jobRole.trim();
    if (typeof company !== "undefined") updateFields.company = company.trim();
    if (typeof experience !== "undefined") updateFields.experience = experience.trim();
    if (typeof resumeUrl !== "undefined") updateFields.resumeUrl = resumeUrl.trim();
    if (typeof bio !== "undefined") updateFields.bio = bio.trim();
    if (typeof location !== "undefined") updateFields.location = location.trim();
    if (typeof website !== "undefined") updateFields.website = website.trim();
    if (typeof githubUsername !== "undefined") updateFields.githubUsername = githubUsername.trim();
    if (typeof leetcodeUsername !== "undefined") updateFields.leetcodeUsername = leetcodeUsername.trim();
    if (typeof skills !== "undefined") {
      if (Array.isArray(skills)) {
        updateFields.skills = skills.map((s: any) => String(s).trim()).filter(Boolean);
      } else if (typeof skills === "string") {
        updateFields.skills = skills.split(",").map((s) => s.trim()).filter(Boolean);
      }
    }

    // 1. Persist to MongoDB if active
    if (mongoose.connection.readyState === 1) {
      try {
        const query = (userId && mongoose.isValidObjectId(userId))
          ? { _id: userId }
          : { email: userEmail?.toLowerCase().trim() };

        user = await User.findOneAndUpdate(
          query,
          { $set: updateFields },
          { new: true }
        ).select("-password");
      } catch (dbErr) {
        console.warn("[MongoDB Update Profile Warn]:", dbErr);
      }
    }

    // 2. Persist to disk and memory store
    const memUser = (userId ? findInMemoryUserById(userId) : undefined) ||
      (userEmail ? findInMemoryUserByEmail(userEmail) : undefined) ||
      req.user;

    if (memUser) {
      Object.assign(memUser, updateFields);
      saveInMemoryUser(memUser);
      if (!user) user = memUser;
    }

    if (!user) {
      res.status(404).json({ success: false, message: "User not found" });
      return;
    }

    res.json({ success: true, user });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || "Failed to update profile" });
  }
};

// @desc    Get user profile by ID or handle (for viewing other users' profiles)
// @route   GET /api/user/public/:idOrHandle
export const getPublicUserProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { idOrHandle } = req.params;
    if (!idOrHandle) {
      res.status(400).json({ success: false, message: "Missing user identifier" });
      return;
    }

    let user: any = null;

    if (mongoose.connection.readyState === 1) {
      try {
        const query = mongoose.isValidObjectId(idOrHandle)
          ? { _id: idOrHandle }
          : {
              $or: [
                { email: idOrHandle.toLowerCase().trim() },
                { githubUsername: idOrHandle.trim() },
                { leetcodeUsername: idOrHandle.trim() },
              ],
            };
        user = await User.findOne(query).select("-password");
      } catch (err) {
        console.warn("[MongoDB Public Profile Query Warn]:", err);
      }
    }

    if (!user) {
      user = findInMemoryUserById(idOrHandle) ||
        findInMemoryUserByEmail(idOrHandle);
      if (!user) {
        const allUsers = persistentStore.getUsers();
        user = allUsers.find(
          (u) =>
            u.githubUsername?.toLowerCase() === idOrHandle.toLowerCase() ||
            u.leetcodeUsername?.toLowerCase() === idOrHandle.toLowerCase()
        );
      }
    }

    if (!user) {
      res.status(404).json({ success: false, message: "User not found" });
      return;
    }

    const raw = user.toObject ? user.toObject() : { ...user };
    const { password, ...safeUser } = raw;
    res.json({ success: true, user: safeUser });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || "Failed to get profile" });
  }
};

// @desc    Update user integrations (GitHub and LeetCode usernames)
// @route   PUT /api/user/integrations
export const updateUserIntegrations = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const userEmail = req.user?.email;

    if (!userId && !userEmail) {
      res.status(401).json({ success: false, message: "Not authorized" });
      return;
    }

    const { githubUsername, leetcodeUsername } = req.body;
    let user: any = null;

    const updateFields: Record<string, any> = {};
    if (typeof githubUsername !== "undefined") updateFields.githubUsername = githubUsername.trim();
    if (typeof leetcodeUsername !== "undefined") updateFields.leetcodeUsername = leetcodeUsername.trim();

    // 1. Persist to MongoDB if active
    if (mongoose.connection.readyState === 1) {
      try {
        const query = (userId && mongoose.isValidObjectId(userId))
          ? { _id: userId }
          : { email: userEmail?.toLowerCase().trim() };

        user = await User.findOneAndUpdate(
          query,
          { $set: updateFields },
          { new: true }
        ).select("-password");
      } catch (dbErr) {
        console.warn("[MongoDB Update Integrations Warn]:", dbErr);
      }
    }

    // 2. Persist to disk and memory store
    const memUser = (userId ? findInMemoryUserById(userId) : undefined) ||
      (userEmail ? findInMemoryUserByEmail(userEmail) : undefined) ||
      req.user;

    if (memUser) {
      if (typeof githubUsername !== "undefined") memUser.githubUsername = githubUsername.trim();
      if (typeof leetcodeUsername !== "undefined") memUser.leetcodeUsername = leetcodeUsername.trim();
      saveInMemoryUser(memUser);
      if (!user) user = memUser;
    }

    if (!user) {
      res.status(404).json({ success: false, message: "User not found" });
      return;
    }

    res.json({ success: true, user });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || "Failed to update integrations" });
  }
};

// @desc    Update user settings (theme, notifications)
// @route   PUT /api/user/settings
export const updateUserSettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;

    if (!userId) {
      res.status(401).json({ success: false, message: "Not authorized" });
      return;
    }

    const { theme, notificationsEnabled } = req.body;
    let settings = null;

    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(userId)) {
      try {
        settings = await UserSettings.findOneAndUpdate(
          { userId },
          {
            $set: {
              ...(theme && { theme }),
              ...(typeof notificationsEnabled !== "undefined" && { notificationsEnabled }),
            },
          },
          { new: true, upsert: true }
        );
      } catch {}
    }

    if (!settings) {
      settings = persistentStore.saveSettings(userId.toString(), {
        ...(theme && { theme }),
        ...(typeof notificationsEnabled !== "undefined" && { notificationsEnabled }),
      });
    }

    res.json({ success: true, settings });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || "Failed to update settings" });
  }
};

// @desc    Get all community members who signed up in the hub
// @route   GET /api/user/community
export const getCommunityUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const currentUserId = req.user?._id?.toString();
    const currentUserEmail = req.user?.email?.toLowerCase().trim();

    let rawUsers: any[] = [];

    // 1. Fetch from MongoDB if connected
    if (mongoose.connection.readyState === 1) {
      try {
        const dbUsers = await User.find().select("-password").lean();
        if (dbUsers && dbUsers.length > 0) {
          rawUsers = dbUsers;
        }
      } catch (err) {
        console.warn("[MongoDB Community Query Warn]:", err);
      }
    }

    // 2. Fetch from persistentStore / disk store and merge
    const diskUsers = persistentStore.getUsers();
    const userMap = new Map<string, any>();

    // Seed disk users
    diskUsers.forEach((u) => {
      const key = (u._id || u.email || "").toLowerCase().trim();
      if (key) userMap.set(key, { ...u });
    });

    // Merge DB users over disk users
    rawUsers.forEach((u) => {
      const key = (u._id?.toString() || u.email || "").toLowerCase().trim();
      if (key) userMap.set(key, { ...userMap.get(key), ...u });
    });

    const allUsers = Array.from(userMap.values());

    // Current user's connected user list
    const currentUser = (currentUserId ? findInMemoryUserById(currentUserId) : undefined) ||
      (currentUserEmail ? findInMemoryUserByEmail(currentUserEmail) : undefined) ||
      diskUsers.find((u) => u._id === currentUserId || u.email.toLowerCase().trim() === currentUserEmail);

    const myConnections: string[] = Array.isArray(currentUser?.connections) ? currentUser.connections : [];

    // 3. Transform to clean, public community member cards
    const communityMembers = allUsers.map((u) => {
      const uId = (u._id?.toString() || u._id || "").toString();
      const uEmail = (u.email || "").toLowerCase().trim();
      const isCurrentUser = Boolean(
        (currentUserId && currentUserId === uId) ||
        (currentUserEmail && currentUserEmail === uEmail)
      );

      // Habits & streak calculation
      const userHabits = persistentStore.getHabits(uId);
      const maxStreak = userHabits.reduce((max, h) => Math.max(max, h.streak || 0), 0);

      const handle =
        u.githubUsername?.trim() ||
        u.leetcodeUsername?.trim() ||
        (uEmail ? uEmail.split("@")[0] : "") ||
        (u.name ? u.name.toLowerCase().replace(/[^a-z0-9]/g, "_") : "builder");

      const isConnected = myConnections.includes(uId) || myConnections.includes(handle);

      return {
        _id: uId,
        name: u.name || "Anonymous Builder",
        email: uEmail,
        handle,
        avatar: u.image || "",
        title: u.jobRole || "Full-Stack Engineer",
        company: u.company || "",
        experience: u.experience || "",
        bio: u.bio || "",
        location: u.location || "",
        website: u.website || "",
        resumeUrl: u.resumeUrl || "",
        skills: Array.isArray(u.skills) ? u.skills : [],
        githubUsername: u.githubUsername || "",
        leetcodeUsername: u.leetcodeUsername || "",
        streak: maxStreak > 0 ? maxStreak : (u.streak || 0),
        isCurrentUser,
        isConnected,
        createdAt: u.createdAt || new Date().toISOString(),
      };
    });

    // Sort: current user first, then connected builders, then highest streak, then newest
    communityMembers.sort((a, b) => {
      if (a.isCurrentUser) return -1;
      if (b.isCurrentUser) return 1;
      if (a.isConnected !== b.isConnected) return a.isConnected ? -1 : 1;
      if (b.streak !== a.streak) return b.streak - a.streak;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    res.json({
      success: true,
      count: communityMembers.length,
      members: communityMembers,
    });
  } catch (error: any) {
    console.error("Get Community Members Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to get community members" });
  }
};

// @desc    Toggle connection with another user (connect / disconnect)
// @route   POST /api/user/connect
export const toggleUserConnection = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const currentUserId = req.user?._id?.toString();
    const currentUserEmail = req.user?.email?.toLowerCase().trim();
    const { targetUserId } = req.body;

    if (!currentUserId && !currentUserEmail) {
      res.status(401).json({ success: false, message: "Not authorized" });
      return;
    }

    if (!targetUserId) {
      res.status(400).json({ success: false, message: "Target user ID is required" });
      return;
    }

    const cleanTarget = String(targetUserId).trim();

    // 1. Update in-memory / persistent store
    const memUser = (currentUserId ? findInMemoryUserById(currentUserId) : undefined) ||
      (currentUserEmail ? findInMemoryUserByEmail(currentUserEmail) : undefined) ||
      persistentStore.getUserById(currentUserId || "") ||
      persistentStore.getUserByEmail(currentUserEmail || "");

    let connections: string[] = [];
    let isConnected = false;

    if (memUser) {
      connections = Array.isArray(memUser.connections) ? [...memUser.connections] : [];
      const idx = connections.indexOf(cleanTarget);
      if (idx > -1) {
        connections.splice(idx, 1);
        isConnected = false;
      } else {
        connections.push(cleanTarget);
        isConnected = true;
      }
      memUser.connections = connections;
      saveInMemoryUser(memUser);
    }

    // 2. Update MongoDB if active
    if (mongoose.connection.readyState === 1 && currentUserId && mongoose.isValidObjectId(currentUserId)) {
      try {
        const op = isConnected
          ? { $addToSet: { connections: cleanTarget } }
          : { $pull: { connections: cleanTarget } };
        await User.findByIdAndUpdate(currentUserId, op);
      } catch (err) {
        console.warn("[MongoDB Connect Update Warn]:", err);
      }
    }

    res.json({
      success: true,
      isConnected,
      connections,
      message: isConnected ? "Connected successfully" : "Disconnected successfully",
    });
  } catch (error: any) {
    console.error("Toggle Connection Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to update connection" });
  }
};

// @desc    Get user's connected people list
// @route   GET /api/user/connections
export const getUserConnections = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const currentUserId = req.user?._id?.toString();
    const currentUserEmail = req.user?.email?.toLowerCase().trim();

    if (!currentUserId && !currentUserEmail) {
      res.status(401).json({ success: false, message: "Not authorized" });
      return;
    }

    const memUser = (currentUserId ? findInMemoryUserById(currentUserId) : undefined) ||
      (currentUserEmail ? findInMemoryUserByEmail(currentUserEmail) : undefined) ||
      persistentStore.getUserById(currentUserId || "") ||
      persistentStore.getUserByEmail(currentUserEmail || "");

    const connections: string[] = Array.isArray(memUser?.connections) ? memUser.connections : [];

    res.json({ success: true, connections });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || "Failed to get connections" });
  }
};
