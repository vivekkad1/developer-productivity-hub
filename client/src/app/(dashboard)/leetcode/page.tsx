"use client";

import { useEffect, useState } from "react";
import { userApi, externalApi } from "@/api/client";
import { LeetCodeView } from "@/features/leetcode/components/LeetCodeView";
import { useAuth } from "@/context/AuthContext";
import { Loader2 } from "@/components/ui/google-icon";

export default function LeetCodePage() {
  const { user: authUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState<string | undefined>(authUser?.leetcodeUsername);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    async function loadLeetCodeData() {
      try {
        const userRes = await userApi.getProfile();
        const lcUser = userRes?.user?.leetcodeUsername || authUser?.leetcodeUsername;
        setUsername(lcUser);

        if (lcUser) {
          const statsRes = await externalApi.getLeetCodeStats(lcUser).catch(() => null);
          setStats(statsRes);
        }
      } catch (err) {
        console.error("Failed to load LeetCode data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadLeetCodeData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <LeetCodeView
        initialUsername={username}
        initialStats={stats}
      />
    </div>
  );
}
