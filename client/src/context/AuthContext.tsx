"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { authApi, UserProfile, invalidateCache } from "../api/client";
import { toast } from "sonner";

const DEFAULT_DEMO_USER: UserProfile = {
  _id: "demo-developer-id",
  name: "Developer",
  email: "developer@workspace.local",
  title: "Senior Full-Stack Engineer",
  jobRole: "Senior Full-Stack Engineer",
  company: "HyperScale Labs",
  experience: "5+ Years",
  resumeUrl: "https://raw.githubusercontent.com/octocat/Spoon-Knife/main/resume.pdf",
  bio: "Building high-performance distributed systems, reactive user interfaces, and compounding daily engineering consistency.",
  location: "San Francisco, CA (Remote)",
  website: "https://github.com/octocat",
  skills: ["TypeScript", "Next.js", "React", "Node.js", "MongoDB", "PostgreSQL", "TailwindCSS", "Docker", "System Design"],
  githubUsername: "octocat",
  leetcodeUsername: "tourist",
};

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<void>;
  register: (name: string, email: string, password?: string) => Promise<void>;
  googleLogin: (data: { email: string; name: string; image?: string; googleId?: string }) => Promise<void>;
  demoLogin: () => void;
  logout: () => void;
  updateUserLocal: (updated: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Initialize auth on mount with instant local hydration
  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      try {
        if (typeof window === "undefined") return;

        const storedToken = localStorage.getItem("token");
        const storedUserJson = localStorage.getItem("devhub_user");

        // 1. If demo session, instantly hydrate without network call
        if (storedToken === "demo-token") {
          let demoUser = DEFAULT_DEMO_USER;
          if (storedUserJson) {
            try {
              demoUser = JSON.parse(storedUserJson);
            } catch {}
          }
          if (isMounted) {
            setToken("demo-token");
            setUser(demoUser);
            setLoading(false);
          }
          return;
        }

        // 2. If real token exists, instantly hydrate local user so screen never hangs
        if (storedToken) {
          if (storedUserJson) {
            try {
              const cachedUser = JSON.parse(storedUserJson);
              if (cachedUser && isMounted) {
                setToken(storedToken);
                setUser(cachedUser);
                setLoading(false); // Render dashboard immediately!
              }
            } catch {}
          }

          // 3. Verify / refresh with backend with a strict 3.5s timeout
          try {
            const timeoutPromise = new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error("Auth verification timeout")), 3500)
            );
            const res = await Promise.race([authApi.getMe(), timeoutPromise]);

            if (res?.user && isMounted) {
              setToken(storedToken);
              setUser(res.user);
              localStorage.setItem("devhub_user", JSON.stringify(res.user));
            }
          } catch (apiErr: any) {
            // Only wipe token if the server explicitly rejected the token with 401
            if (apiErr?.response?.status === 401) {
              if (isMounted) {
                localStorage.removeItem("token");
                localStorage.removeItem("devhub_user");
                setToken(null);
                setUser(null);
              }
            } else {
              // Server is offline, network error, or timeout:
              // Keep the cached local user authenticated so user isn't locked out!
              console.warn("[DevHub Auth] Backend unreachable or timed out; maintaining cached session.");
            }
          }
        } else {
          // No token stored at all
          if (isMounted) {
            setToken(null);
            setUser(null);
          }
        }
      } catch (err) {
        console.error("[DevHub Auth] Unexpected init error:", err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (email: string, password?: string) => {
    try {
      const res = await authApi.login({ email, password });
      if (res.token) {
        if (typeof window !== "undefined") {
          localStorage.setItem("token", res.token);
          if (res.user) localStorage.setItem("devhub_user", JSON.stringify(res.user));
        }
        setToken(res.token);
        setUser(res.user);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Login failed");
      throw error;
    }
  };

  const register = async (name: string, email: string, password?: string) => {
    try {
      const res = await authApi.register({ name, email, password });
      if (res.token) {
        if (typeof window !== "undefined") {
          localStorage.setItem("token", res.token);
          if (res.user) localStorage.setItem("devhub_user", JSON.stringify(res.user));
        }
        setToken(res.token);
        setUser(res.user);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Registration failed");
      throw error;
    }
  };

  const googleLogin = async (data: { email: string; name: string; image?: string; googleId?: string }) => {
    try {
      const res = await authApi.googleLogin(data);
      if (res.token) {
        if (typeof window !== "undefined") {
          localStorage.setItem("token", res.token);
          if (res.user) localStorage.setItem("devhub_user", JSON.stringify(res.user));
        }
        setToken(res.token);
        setUser(res.user);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Google sign-in failed");
      throw error;
    }
  };

  // Instant Guest / Demo Mode
  const demoLogin = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("token", "demo-token");
      localStorage.setItem("devhub_user", JSON.stringify(DEFAULT_DEMO_USER));
    }
    setToken("demo-token");
    setUser(DEFAULT_DEMO_USER);
    setLoading(false);
  };

  const logout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("devhub_token");
      localStorage.removeItem("devhub_user");
      sessionStorage.clear();
    }
    invalidateCache();
    setToken(null);
    setUser(null);
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  };

  const updateUserLocal = (updated: Partial<UserProfile>) => {
    setUser((prev) => {
      if (!prev) return null;
      const next = { ...prev, ...updated };
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("devhub_user", JSON.stringify(next));
        } catch {}
      }
      return next;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        googleLogin,
        demoLogin,
        logout,
        updateUserLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
