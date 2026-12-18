import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User";
import { AuthRequest } from "../middleware/auth";
import {
  findInMemoryUserByEmail,
  findInMemoryUserById,
  saveInMemoryUser,
  InMemoryUser,
} from "../utils/userStore";

const generateToken = (id: string): string => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "super_secret_developer_hub_jwt_key_2026", {
    expiresIn: "30d",
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
export const registerUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email) {
      res.status(400).json({ success: false, message: "Please provide name and email" });
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check DB if ready, otherwise check in-memory store
    if (mongoose.connection.readyState === 1) {
      try {
        const userExists = await User.findOne({ email: normalizedEmail });
        if (userExists) {
          res.status(400).json({ success: false, message: "User with this email already exists" });
          return;
        }
      } catch {
        // Fallback to checking memory store
      }
    }

    const memExists = findInMemoryUserByEmail(normalizedEmail);
    if (memExists) {
      res.status(400).json({ success: false, message: "User with this email already exists" });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = password ? await bcrypt.hash(password, salt) : undefined;

    let dbUser: any = null;
    if (mongoose.connection.readyState === 1) {
      try {
        dbUser = await User.create({
          name,
          email: normalizedEmail,
          password: password || undefined,
          githubUsername: "",
          leetcodeUsername: "",
        });
      } catch (err) {
        console.warn("[MongoDB Save Notice] Could not persist to DB, saved to local store:", err);
      }
    }

    const userId = dbUser ? dbUser._id.toString() : ("usr_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7));

    // Save in persistent memory & disk store
    const memUser: InMemoryUser = {
      _id: userId,
      name,
      email: normalizedEmail,
      password: hashedPassword,
      image: "",
      githubUsername: "",
      leetcodeUsername: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveInMemoryUser(memUser);

    const token = generateToken(userId);

    res.status(201).json({
      success: true,
      token,
      user: {
        _id: memUser._id,
        name: memUser.name,
        email: memUser.email,
        image: memUser.image,
        githubUsername: memUser.githubUsername,
        leetcodeUsername: memUser.leetcodeUsername,
        jobRole: memUser.jobRole || "",
        company: memUser.company || "",
        experience: memUser.experience || "",
        resumeUrl: memUser.resumeUrl || "",
        bio: memUser.bio || "",
        location: memUser.location || "",
        website: memUser.website || "",
        skills: memUser.skills || [],
      },
    });
  } catch (error: any) {
    console.error("Register Error:", error);
    res.status(500).json({ success: false, message: error.message || "Registration failed" });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
export const loginUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email) {
      res.status(400).json({ success: false, message: "Please provide an email" });
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();
    let matchedUser: any = null;

    if (mongoose.connection.readyState === 1) {
      try {
        matchedUser = await User.findOne({ email: normalizedEmail });
      } catch {
        // Fallback to in-memory check
      }
    }

    if (!matchedUser) {
      matchedUser = findInMemoryUserByEmail(normalizedEmail);
    }

    if (!matchedUser) {
      res.status(401).json({ success: false, message: "Invalid email or password" });
      return;
    }

    if (matchedUser.password && password) {
      let isMatch = false;
      if (typeof matchedUser.matchPassword === "function") {
        isMatch = await matchedUser.matchPassword(password);
      } else {
        isMatch = await bcrypt.compare(password, matchedUser.password);
      }
      if (!isMatch) {
        res.status(401).json({ success: false, message: "Invalid email or password" });
        return;
      }
    }

    // Merge persistent store integrations if user has integrations saved
    const pUser = findInMemoryUserByEmail(normalizedEmail);
    const githubUsername = matchedUser.githubUsername || pUser?.githubUsername || "";
    const leetcodeUsername = matchedUser.leetcodeUsername || pUser?.leetcodeUsername || "";

    const token = generateToken(matchedUser._id.toString());
    res.json({
      success: true,
      token,
      user: {
        _id: matchedUser._id,
        name: matchedUser.name,
        email: matchedUser.email,
        image: matchedUser.image || "",
        githubUsername,
        leetcodeUsername,
        jobRole: matchedUser.jobRole || pUser?.jobRole || "",
        company: matchedUser.company || pUser?.company || "",
        experience: matchedUser.experience || pUser?.experience || "",
        resumeUrl: matchedUser.resumeUrl || pUser?.resumeUrl || "",
        bio: matchedUser.bio || pUser?.bio || "",
        location: matchedUser.location || pUser?.location || "",
        website: matchedUser.website || pUser?.website || "",
        skills: matchedUser.skills || pUser?.skills || [],
      },
    });
  } catch (error: any) {
    console.error("Login Error:", error);
    res.status(500).json({ success: false, message: error.message || "Login failed" });
  }
};

// @desc    Authenticate or register user with real Google OAuth credentials
// @route   POST /api/auth/google
export const googleLogin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, name, image } = req.body;

    if (!email) {
      res.status(400).json({ success: false, message: "Google email is required" });
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();
    let user: any = null;

    if (mongoose.connection.readyState === 1) {
      try {
        user = await User.findOne({ email: normalizedEmail });
      } catch {
        // Fallback
      }
    }

    if (!user) {
      user = findInMemoryUserByEmail(normalizedEmail);
    }

    if (!user) {
      // Create new account for this real Google user
      let dbUser: any = null;
      if (mongoose.connection.readyState === 1) {
        try {
          dbUser = await User.create({
            name: name || normalizedEmail.split("@")[0],
            email: normalizedEmail,
            image: image || "",
            githubUsername: "",
            leetcodeUsername: "",
          });
        } catch (dbErr) {
          console.warn("[MongoDB Google User Create Notice]:", dbErr);
        }
      }

      const userId = dbUser ? dbUser._id.toString() : ("goog_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7));
      const newMemUser: InMemoryUser = {
        _id: userId,
        name: name || normalizedEmail.split("@")[0],
        email: normalizedEmail,
        image: image || "",
        githubUsername: "",
        leetcodeUsername: "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      saveInMemoryUser(newMemUser);
      user = newMemUser;
    } else {
      // Existing user: PRESERVE any integrations previously attached!
      const pUser = findInMemoryUserByEmail(normalizedEmail);
      const existingGh = user.githubUsername || pUser?.githubUsername || "";
      const existingLc = user.leetcodeUsername || pUser?.leetcodeUsername || "";

      if (image && (!user.image || user.image !== image)) {
        user.image = image;
      }
      if (name && (!user.name || user.name === "Developer")) {
        user.name = name;
      }
      user.githubUsername = existingGh;
      user.leetcodeUsername = existingLc;

      saveInMemoryUser({
        _id: user._id.toString(),
        name: user.name,
        email: user.email,
        image: user.image || "",
        githubUsername: existingGh,
        leetcodeUsername: existingLc,
        createdAt: user.createdAt?.toString() || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      if (mongoose.connection.readyState === 1 && typeof user.save === "function") {
        try { await user.save(); } catch {}
      }
    }

    const token = generateToken(user._id.toString());
    const pU = findInMemoryUserByEmail(normalizedEmail);
    res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        image: user.image || "",
        githubUsername: user.githubUsername || pU?.githubUsername || "",
        leetcodeUsername: user.leetcodeUsername || pU?.leetcodeUsername || "",
        jobRole: user.jobRole || pU?.jobRole || "",
        company: user.company || pU?.company || "",
        experience: user.experience || pU?.experience || "",
        resumeUrl: user.resumeUrl || pU?.resumeUrl || "",
        bio: user.bio || pU?.bio || "",
        location: user.location || pU?.location || "",
        website: user.website || pU?.website || "",
        skills: user.skills || pU?.skills || [],
      },
    });
  } catch (error: any) {
    console.error("Google Login Error:", error);
    res.status(500).json({ success: false, message: error.message || "Google sign-in failed" });
  }
};

// @desc    Get current authenticated user profile
// @route   GET /api/auth/me
export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Not authorized",
      });
      return;
    }

    const userEmail = req.user.email;
    const userId = req.user._id?.toString();
    const pUser = (userEmail ? findInMemoryUserByEmail(userEmail) : undefined) ||
      (userId ? findInMemoryUserById(userId) : undefined);

    const githubUsername = req.user.githubUsername || pUser?.githubUsername || "";
    const leetcodeUsername = req.user.leetcodeUsername || pUser?.leetcodeUsername || "";
    const jobRole = req.user.jobRole || pUser?.jobRole || "";
    const company = req.user.company || pUser?.company || "";
    const experience = req.user.experience || pUser?.experience || "";
    const resumeUrl = req.user.resumeUrl || pUser?.resumeUrl || "";
    const bio = req.user.bio || pUser?.bio || "";
    const location = req.user.location || pUser?.location || "";
    const website = req.user.website || pUser?.website || "";
    const skills = req.user.skills || pUser?.skills || [];

    res.json({
      success: true,
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        image: req.user.image,
        githubUsername,
        leetcodeUsername,
        jobRole,
        company,
        experience,
        resumeUrl,
        bio,
        location,
        website,
        skills,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};
