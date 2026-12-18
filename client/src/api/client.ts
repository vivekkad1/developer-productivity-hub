import axios from "axios";

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "/api",
  timeout: 20000, // 20s timeout handles free-tier cold starts without hanging indefinitely
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to attach token
API.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      typeof window !== "undefined" &&
      window.location.pathname !== "/login"
    ) {
      // Don't auto-redirect if checking auth or on login page
    }
    return Promise.reject(error);
  }
);

/* =========================================================================
   AUTH API
========================================================================= */
export const authApi = {
  register: (data: { name: string; email: string; password?: string }) =>
    API.post("/auth/register", data).then((res) => res.data),
  login: (data: { email: string; password?: string }) =>
    API.post("/auth/login", data).then((res) => res.data),
  googleLogin: (data: { email: string; name: string; image?: string; googleId?: string }) =>
    API.post("/auth/google", data).then((res) => res.data),
  getMe: () => API.get("/auth/me").then((res) => res.data),
};

/* =========================================================================
   IN-MEMORY FAST CACHE (0ms Navigation Speed)
========================================================================= */
const apiCache = new Map<string, { data: any; expiry: number }>();

function getCached<T>(key: string, ttlMs: number, fetcher: () => Promise<T>): Promise<T> {
  const cached = apiCache.get(key);
  const now = Date.now();
  if (cached && now < cached.expiry) {
    return Promise.resolve(cached.data as T);
  }
  return fetcher().then((data) => {
    apiCache.set(key, { data, expiry: now + ttlMs });
    return data;
  });
}

export function invalidateCache(keyPrefix?: string) {
  if (!keyPrefix) {
    apiCache.clear();
  } else {
    for (const key of apiCache.keys()) {
      if (key.startsWith(keyPrefix)) apiCache.delete(key);
    }
  }
}

/* =========================================================================
   TASKS API
========================================================================= */
export interface Task {
  _id: string;
  title: string;
  priority: "High" | "Medium" | "Low";
  category: "Coding" | "Learning" | "Work" | "Personal";
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export const tasksApi = {
  getTasks: () =>
    getCached<Task[]>("tasks", 15000, () =>
      API.get<{ success: boolean; data: Task[] }>("/tasks").then((res) => res.data.data)
    ),
  createTask: (data: { title: string; priority: string; category: string }) => {
    invalidateCache("tasks");
    return API.post<{ success: boolean; data: Task }>("/tasks", data).then((res) => res.data.data);
  },
  updateTask: (id: string, data: Partial<Task>) => {
    invalidateCache("tasks");
    return API.put<{ success: boolean; data: Task }>(`/tasks/${id}`, data).then((res) => res.data.data);
  },
  deleteTask: (id: string) => {
    invalidateCache("tasks");
    return API.delete(`/tasks/${id}`).then((res) => res.data);
  },
};

/* =========================================================================
   HABITS API
========================================================================= */
export interface Habit {
  _id: string;
  title: string;
  streak: number;
  completions: string[];
  createdAt: string;
  updatedAt: string;
}

export const habitsApi = {
  getHabits: () =>
    getCached<Habit[]>("habits", 15000, () =>
      API.get<{ success: boolean; data: Habit[] }>("/habits").then((res) => res.data.data)
    ),
  createHabit: (title: string) => {
    invalidateCache("habits");
    return API.post<{ success: boolean; data: Habit }>("/habits", { title }).then((res) => res.data.data);
  },
  toggleHabit: (id: string) => {
    invalidateCache("habits");
    return API.patch<{ success: boolean; data: Habit }>(`/habits/${id}/toggle`).then((res) => res.data.data);
  },
  deleteHabit: (id: string) => {
    invalidateCache("habits");
    return API.delete(`/habits/${id}`).then((res) => res.data);
  },
};

/* =========================================================================
   GOALS API
========================================================================= */
export interface Goal {
  _id: string;
  title: string;
  type: "Weekly" | "Monthly";
  targetDate: string;
  progress: number;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export const goalsApi = {
  getGoals: () =>
    getCached<Goal[]>("goals", 15000, () =>
      API.get<{ success: boolean; data: Goal[] }>("/goals").then((res) => res.data.data)
    ),
  createGoal: (data: { title: string; type: string; targetDate: string }) => {
    invalidateCache("goals");
    return API.post<{ success: boolean; data: Goal }>("/goals", data).then((res) => res.data.data);
  },
  updateProgress: (id: string, progress: number) => {
    invalidateCache("goals");
    return API.patch<{ success: boolean; data: Goal }>(`/goals/${id}/progress`, { progress }).then(
      (res) => res.data.data
    );
  },
  deleteGoal: (id: string) => {
    invalidateCache("goals");
    return API.delete(`/goals/${id}`).then((res) => res.data);
  },
};

/* =========================================================================
   LEARNING GOALS API
========================================================================= */
export interface LearningGoal {
  _id: string;
  title: string;
  progress: number;
  startDate: string;
  targetDate: string;
  status: "Not Started" | "In Progress" | "Completed";
  createdAt: string;
  updatedAt: string;
}

export const learningApi = {
  getGoals: () =>
    getCached<LearningGoal[]>("learning", 15000, () =>
      API.get<{ success: boolean; data: LearningGoal[] }>("/learning").then((res) => res.data.data)
    ),
  createGoal: (data: { title: string; targetDate: string }) => {
    invalidateCache("learning");
    return API.post<{ success: boolean; data: LearningGoal }>("/learning", data).then((res) => res.data.data);
  },
  updateProgress: (id: string, progress: number) => {
    invalidateCache("learning");
    return API.patch<{ success: boolean; data: LearningGoal }>(`/learning/${id}/progress`, { progress }).then(
      (res) => res.data.data
    );
  },
  deleteGoal: (id: string) => {
    invalidateCache("learning");
    return API.delete(`/learning/${id}`).then((res) => res.data);
  },
};

/* =========================================================================
   USER & INTEGRATIONS API
========================================================================= */
export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  image?: string;
  title?: string;
  bio?: string;
  githubUsername?: string;
  leetcodeUsername?: string;
  jobRole?: string;
  company?: string;
  experience?: string;
  resumeUrl?: string;
  location?: string;
  website?: string;
  skills?: string[];
}

export interface CommunityMember {
  _id: string;
  name: string;
  email: string;
  handle: string;
  avatar?: string;
  title?: string;
  company?: string;
  experience?: string;
  bio?: string;
  location?: string;
  website?: string;
  resumeUrl?: string;
  skills?: string[];
  githubUsername?: string;
  leetcodeUsername?: string;
  streak: number;
  isCurrentUser: boolean;
  isConnected: boolean;
  createdAt: string;
}

export const userApi = {
  getProfile: () => API.get("/user/profile").then((res) => res.data),
  getPublicProfile: (idOrHandle: string) =>
    API.get(`/user/public/${encodeURIComponent(idOrHandle)}`).then((res) => res.data),
  getCommunityMembers: () =>
    API.get<{ success: boolean; count: number; members: CommunityMember[] }>("/user/community").then(
      (res) => res.data
    ),
  toggleConnect: (targetUserId: string) =>
    API.post<{ success: boolean; isConnected: boolean; connections: string[]; message: string }>(
      "/user/connect",
      { targetUserId }
    ).then((res) => res.data),
  getConnections: () =>
    API.get<{ success: boolean; connections: string[] }>("/user/connections").then((res) => res.data),
  updateProfile: (data: {
    name?: string;
    bio?: string;
    jobRole?: string;
    company?: string;
    experience?: string;
    resumeUrl?: string;
    location?: string;
    website?: string;
    skills?: string[] | string;
    githubUsername?: string;
    leetcodeUsername?: string;
  }) => API.put("/user/profile", data).then((res) => res.data),
  updateIntegrations: (data: { githubUsername?: string; leetcodeUsername?: string }) =>
    API.put("/user/integrations", data).then((res) => res.data),
  updateSettings: (data: { theme?: string; notificationsEnabled?: boolean }) =>
    API.put("/user/settings", data).then((res) => res.data),
};

export interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

export interface GitHubContributionsData {
  username: string;
  total: number;
  streak: number;
  maxStreak: number;
  activeDays: number;
  contributions: ContributionDay[];
}

export const externalApi = {
  getGitHubProfile: (username: string) =>
    API.get(`/github/profile/${encodeURIComponent(username)}`).then((res) => res.data.data),
  getGitHubRepos: (username: string) =>
    API.get(`/github/repos/${encodeURIComponent(username)}`).then((res) => res.data.data),
  getGitHubContributions: (username: string) =>
    API.get<{ success: boolean; data: GitHubContributionsData }>(
      `/github/contributions/${encodeURIComponent(username)}`
    ).then((res) => res.data.data),
  getLeetCodeStats: (username: string) =>
    API.get(`/leetcode/stats/${encodeURIComponent(username)}`).then((res) => res.data.data),
  getDevToArticles: () => API.get("/news").then((res) => res.data.data),
  getArticles: () => API.get("/news").then((res) => res.data.data),
};

export default API;
