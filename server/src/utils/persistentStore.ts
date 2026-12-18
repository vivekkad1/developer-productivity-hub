import fs from "fs";
import path from "path";

// File paths for persistent JSON storage
const DATA_DIR = path.resolve(__dirname, "../../data");

const USERS_FILE = path.join(DATA_DIR, "users.json");
const TASKS_FILE = path.join(DATA_DIR, "tasks.json");
const HABITS_FILE = path.join(DATA_DIR, "habits.json");
const GOALS_FILE = path.join(DATA_DIR, "goals.json");
const LEARNING_FILE = path.join(DATA_DIR, "learning.json");
const SETTINGS_FILE = path.join(DATA_DIR, "settings.json");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch (err) {
    console.error("[PersistentStore] Error creating data directory:", err);
  }
}

// Helper to safely read JSON file
function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) {
      return fallback;
    }
    const data = fs.readFileSync(filePath, "utf-8");
    if (!data.trim()) return fallback;
    return JSON.parse(data);
  } catch (err) {
    console.error(`[PersistentStore] Error reading file ${filePath}:`, err);
    return fallback;
  }
}

// Helper to safely write JSON file
function writeJsonFile<T>(filePath: string, data: T): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tempFile = `${filePath}.tmp.${Date.now()}`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(tempFile, filePath);
  } catch (err) {
    console.error(`[PersistentStore] Error writing file ${filePath}:`, err);
    try {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
    } catch {}
  }
}

export interface StoredUser {
  _id: string;
  name: string;
  email: string;
  password?: string;
  image?: string;
  githubUsername?: string;
  leetcodeUsername?: string;
  jobRole?: string;
  company?: string;
  experience?: string;
  resumeUrl?: string;
  bio?: string;
  location?: string;
  website?: string;
  skills?: string[];
  connections?: string[];
  createdAt: string;
  updatedAt: string;
}

export const persistentStore = {
  // Users
  getUsers(): StoredUser[] {
    return readJsonFile<StoredUser[]>(USERS_FILE, []);
  },

  getUserById(id: string): StoredUser | undefined {
    const users = this.getUsers();
    return users.find((u) => u._id === id);
  },

  getUserByEmail(email: string): StoredUser | undefined {
    if (!email) return undefined;
    const normalized = email.toLowerCase().trim();
    const users = this.getUsers();
    return users.find((u) => u.email.toLowerCase().trim() === normalized);
  },

  saveUser(user: StoredUser): StoredUser {
    const users = this.getUsers();
    const index = users.findIndex(
      (u) => u._id === user._id || u.email.toLowerCase().trim() === user.email.toLowerCase().trim()
    );

    if (index >= 0) {
      users[index] = { ...users[index], ...user, updatedAt: new Date().toISOString() };
    } else {
      users.push({
        ...user,
        githubUsername: user.githubUsername || "",
        leetcodeUsername: user.leetcodeUsername || "",
        jobRole: user.jobRole || "",
        company: user.company || "",
        experience: user.experience || "",
        resumeUrl: user.resumeUrl || "",
        bio: user.bio || "",
        location: user.location || "",
        website: user.website || "",
        skills: user.skills || [],
        connections: user.connections || [],
        createdAt: user.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    writeJsonFile(USERS_FILE, users);
    return users[index >= 0 ? index : users.length - 1];
  },

  updateProfile(userIdOrEmail: string, data: Partial<StoredUser>): StoredUser | undefined {
    const users = this.getUsers();
    const normalizedTarget = userIdOrEmail.toLowerCase().trim();
    const index = users.findIndex(
      (u) => u._id === userIdOrEmail || u.email.toLowerCase().trim() === normalizedTarget
    );

    if (index >= 0) {
      users[index] = {
        ...users[index],
        ...data,
        updatedAt: new Date().toISOString(),
      };
      writeJsonFile(USERS_FILE, users);
      return users[index];
    }
    return undefined;
  },

  updateIntegrations(userIdOrEmail: string, data: { githubUsername?: string; leetcodeUsername?: string }): StoredUser | undefined {
    const users = this.getUsers();
    const normalizedTarget = userIdOrEmail.toLowerCase().trim();
    const index = users.findIndex(
      (u) => u._id === userIdOrEmail || u.email.toLowerCase().trim() === normalizedTarget
    );

    if (index >= 0) {
      if (typeof data.githubUsername !== "undefined") {
        users[index].githubUsername = data.githubUsername;
      }
      if (typeof data.leetcodeUsername !== "undefined") {
        users[index].leetcodeUsername = data.leetcodeUsername;
      }
      users[index].updatedAt = new Date().toISOString();
      writeJsonFile(USERS_FILE, users);
      return users[index];
    }
    return undefined;
  },

  // Tasks
  getTasks(userId?: string): any[] {
    const tasks = readJsonFile<any[]>(TASKS_FILE, []);
    if (userId) {
      return tasks.filter((t) => t.userId === userId || !t.userId);
    }
    return tasks;
  },

  saveTask(task: any): any {
    const tasks = readJsonFile<any[]>(TASKS_FILE, []);
    tasks.unshift(task);
    writeJsonFile(TASKS_FILE, tasks);
    return task;
  },

  updateTask(id: string, updates: any): any {
    const tasks = readJsonFile<any[]>(TASKS_FILE, []);
    const index = tasks.findIndex((t) => t._id === id);
    if (index >= 0) {
      tasks[index] = { ...tasks[index], ...updates, updatedAt: new Date().toISOString() };
      writeJsonFile(TASKS_FILE, tasks);
      return tasks[index];
    }
    return null;
  },

  deleteTask(id: string): boolean {
    const tasks = readJsonFile<any[]>(TASKS_FILE, []);
    const filtered = tasks.filter((t) => t._id !== id);
    writeJsonFile(TASKS_FILE, filtered);
    return true;
  },

  // Habits
  getHabits(userId?: string): any[] {
    const habits = readJsonFile<any[]>(HABITS_FILE, []);
    if (userId) {
      return habits.filter((h) => h.userId === userId || !h.userId);
    }
    return habits;
  },

  saveHabit(habit: any): any {
    const habits = readJsonFile<any[]>(HABITS_FILE, []);
    habits.unshift(habit);
    writeJsonFile(HABITS_FILE, habits);
    return habit;
  },

  updateHabit(id: string, updates: any): any {
    const habits = readJsonFile<any[]>(HABITS_FILE, []);
    const index = habits.findIndex((h) => h._id === id);
    if (index >= 0) {
      habits[index] = { ...habits[index], ...updates, updatedAt: new Date().toISOString() };
      writeJsonFile(HABITS_FILE, habits);
      return habits[index];
    }
    return null;
  },

  deleteHabit(id: string): boolean {
    const habits = readJsonFile<any[]>(HABITS_FILE, []);
    const filtered = habits.filter((h) => h._id !== id);
    writeJsonFile(HABITS_FILE, filtered);
    return true;
  },

  // Goals
  getGoals(userId?: string): any[] {
    const goals = readJsonFile<any[]>(GOALS_FILE, []);
    if (userId) {
      return goals.filter((g) => g.userId === userId || !g.userId);
    }
    return goals;
  },

  saveGoal(goal: any): any {
    const goals = readJsonFile<any[]>(GOALS_FILE, []);
    goals.unshift(goal);
    writeJsonFile(GOALS_FILE, goals);
    return goal;
  },

  updateGoal(id: string, updates: any): any {
    const goals = readJsonFile<any[]>(GOALS_FILE, []);
    const index = goals.findIndex((g) => g._id === id);
    if (index >= 0) {
      goals[index] = { ...goals[index], ...updates, updatedAt: new Date().toISOString() };
      writeJsonFile(GOALS_FILE, goals);
      return goals[index];
    }
    return null;
  },

  deleteGoal(id: string): boolean {
    const goals = readJsonFile<any[]>(GOALS_FILE, []);
    const filtered = goals.filter((g) => g._id !== id);
    writeJsonFile(GOALS_FILE, filtered);
    return true;
  },

  // Learning
  getLearning(userId?: string): any[] {
    const items = readJsonFile<any[]>(LEARNING_FILE, []);
    if (userId) {
      return items.filter((l) => l.userId === userId || !l.userId);
    }
    return items;
  },

  saveLearning(item: any): any {
    const items = readJsonFile<any[]>(LEARNING_FILE, []);
    items.unshift(item);
    writeJsonFile(LEARNING_FILE, items);
    return item;
  },

  updateLearning(id: string, updates: any): any {
    const items = readJsonFile<any[]>(LEARNING_FILE, []);
    const index = items.findIndex((l) => l._id === id);
    if (index >= 0) {
      items[index] = { ...items[index], ...updates, updatedAt: new Date().toISOString() };
      writeJsonFile(LEARNING_FILE, items);
      return items[index];
    }
    return null;
  },

  deleteLearning(id: string): boolean {
    const items = readJsonFile<any[]>(LEARNING_FILE, []);
    const filtered = items.filter((l) => l._id !== id);
    writeJsonFile(LEARNING_FILE, filtered);
    return true;
  },

  // Settings
  getSettings(userId: string): any {
    const all = readJsonFile<Record<string, any>>(SETTINGS_FILE, {});
    return all[userId] || { theme: "dark", notificationsEnabled: true };
  },

  saveSettings(userId: string, settings: any): any {
    const all = readJsonFile<Record<string, any>>(SETTINGS_FILE, {});
    all[userId] = { ...all[userId], ...settings };
    writeJsonFile(SETTINGS_FILE, all);
    return all[userId];
  },
};
