"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { userApi, externalApi } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { ContributionsHeatmap } from "@/components/shared/ContributionsHeatmap";
import {
  Code2,
  Target,
  Award,
  ShieldAlert,
  ArrowRight,
  Settings,
  Percent,
  Trophy,
  ExternalLink,
} from "@/components/ui/google-icon";
import { toast } from "sonner";

interface LeetCodeViewProps {
  initialUsername?: string;
  initialStats?: any;
}

export function LeetCodeView({ initialUsername, initialStats }: LeetCodeViewProps) {
  const { user: authUser, updateUserLocal } = useAuth();
  const effectiveUsername = initialUsername || authUser?.leetcodeUsername || "";
  const [username, setUsername] = useState(effectiveUsername);
  const [stats, setStats] = useState<any>(initialStats);
  const [isEditing, setIsEditing] = useState(!effectiveUsername);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const active = initialUsername || authUser?.leetcodeUsername || "";
    if (active) {
      setUsername(active);
      setIsEditing(false);
      if (!stats) {
        externalApi.getLeetCodeStats(active).then(setStats).catch(() => null);
      }
    }
  }, [initialUsername, authUser?.leetcodeUsername]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    setLoading(true);
    try {
      const statsData = await externalApi.getLeetCodeStats(username.trim());
      await userApi.updateIntegrations({ leetcodeUsername: username.trim() });
      updateUserLocal({ leetcodeUsername: username.trim() });

      setStats(statsData);
      setIsEditing(false);
      toast.success("LeetCode profile linked successfully");
    } catch {
      toast.error("Failed to fetch LeetCode user. Ensure the username is public.");
    } finally {
      setLoading(false);
    }
  };

  const handleUnlink = async () => {
    setLoading(true);
    try {
      await userApi.updateIntegrations({ leetcodeUsername: "" });
      updateUserLocal({ leetcodeUsername: "" });
      setUsername("");
      setStats(null);
      setIsEditing(true);
      toast.success("LeetCode profile unlinked");
    } catch {
      toast.error("Failed to unlink profile");
    } finally {
      setLoading(false);
    }
  };

  if (isEditing) {
    return (
      <div className="max-w-md mx-auto mt-12 animate-in fade-in duration-200">
        <Card className="rounded-xl border border-border bg-card overflow-hidden shadow-2xl">
          <CardHeader className="pt-5 border-b border-border">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-md bg-secondary border border-border text-foreground">
                <Code2 className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-base font-bold text-foreground">Connect LeetCode</CardTitle>
                <CardDescription className="text-xs mt-0.5 text-muted-foreground">
                  Track your solved problem stats, contest ranking, and progress.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-5 pb-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  LeetCode Username
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    leetcode.com/
                  </span>
                  <Input
                    type="text"
                    placeholder="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={loading}
                    className="pl-28 text-xs bg-secondary/40 border-border text-foreground placeholder:text-muted-foreground focus:border-foreground/30"
                    required
                  />
                </div>
              </div>
              <Button
                type="submit"
                className="w-full bg-foreground hover:bg-foreground/90 text-background font-semibold text-xs flex items-center justify-center gap-2"
                disabled={loading || !username.trim()}
              >
                {loading ? "Connecting..." : "Connect Account"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const completionPct = stats?.totalQuestions
    ? Math.round((stats.totalSolved / stats.totalQuestions) * 100)
    : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            LeetCode
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Problem stats and algorithm ranking for{" "}
            <span className="text-foreground font-semibold">@{username}</span>.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleUnlink}
          disabled={loading}
          className="text-xs flex items-center gap-2 border-border bg-secondary hover:bg-secondary/80 text-foreground"
        >
          <Settings className="h-3.5 w-3.5" />
          Disconnect
        </Button>
      </div>

      {!stats ? (
        <Card className="rounded-xl border border-border bg-card">
          <CardContent className="py-6 flex items-center gap-3 text-muted-foreground">
            <ShieldAlert className="h-5 w-5 shrink-0 text-foreground" />
            <p className="text-xs font-mono">
              FAILED_TO_LOAD_TELEMETRY // Ensure user @{username} is public on leetcode.com.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-12 items-start">
          {/* Summary Column */}
          <div className="md:col-span-4 space-y-3.5 md:sticky md:top-4">
            <Card className="rounded-xl border border-border bg-card overflow-hidden">
              <CardHeader className="pb-2 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                    // SOLVED_VOLUME
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-border bg-secondary text-muted-foreground">
                    {completionPct}% INDEXED
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-baseline">
                  <span className="text-3xl font-extrabold font-mono text-foreground tracking-tight">
                    {stats.totalSolved}
                  </span>
                  <span className="text-xs font-mono text-muted-foreground">
                    / {stats.totalQuestions} AVAILABLE
                  </span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden border border-border">
                  <div
                    className="h-full bg-foreground rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, completionPct)}%` }}
                  />
                </div>

                <a
                  href={`https://leetcode.com/${username}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-secondary border border-border text-foreground hover:bg-secondary/80 text-xs font-mono py-2 transition-all mt-1"
                >
                  <span>VIEW LEETCODE PROFILE</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </CardContent>
            </Card>

            <Card className="rounded-xl border border-border bg-card">
              <CardContent className="pt-4 grid grid-cols-2 gap-3">
                <div className="p-2.5 rounded-lg bg-secondary/50 border border-border">
                  <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1">
                    <Trophy className="h-3 w-3 text-amber-500" /> RANK
                  </span>
                  <p className="text-sm font-bold font-mono text-foreground mt-0.5">
                    {stats.ranking ? stats.ranking.toLocaleString() : "Top 5%"}
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-secondary/50 border border-border">
                  <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1">
                    <Percent className="h-3 w-3 text-emerald-500" /> ACC_RATE
                  </span>
                  <p className="text-sm font-bold font-mono text-foreground mt-0.5">
                    {stats.acceptanceRate}%
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-xl border border-border bg-card">
              <CardContent className="p-3.5 flex justify-between items-center">
                <div>
                  <span className="text-[10px] font-mono text-muted-foreground">
                    // REPUTATION_POINTS
                  </span>
                  <p className="text-base font-bold font-mono text-foreground mt-0.5">
                    {stats.contributionPoints || stats.reputation || 0} pts
                  </p>
                </div>
                <div className="p-2 rounded-md bg-secondary border border-border text-foreground">
                  <Award className="h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Difficulty Breakdown */}
          <Card className="md:col-span-8 rounded-xl border border-border bg-card overflow-hidden">
            <CardHeader className="pb-3 pt-4 border-b border-border bg-secondary/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded bg-secondary border border-border flex items-center justify-center text-foreground">
                    <Target className="h-3.5 w-3.5" />
                  </div>
                  <CardTitle className="text-sm font-bold text-foreground">Complexity Matrix</CardTitle>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-border bg-secondary text-muted-foreground">
                  THREE_TIER_SEGMENTATION
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 p-5">
              {/* Easy */}
              <div className="space-y-1.5 p-3.5 rounded-lg border border-border bg-secondary/30">
                <div className="flex justify-between items-center text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="font-bold text-foreground">TIER 1 // EASY</span>
                  </div>
                  <span className="text-muted-foreground">
                    <strong className="text-foreground font-bold">{stats.easySolved}</strong> / {stats.totalEasy}
                  </span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden border border-border">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (stats.easySolved / (stats.totalEasy || 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Medium */}
              <div className="space-y-1.5 p-3.5 rounded-lg border border-border bg-secondary/30">
                <div className="flex justify-between items-center text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    <span className="font-bold text-foreground">TIER 2 // MEDIUM</span>
                  </div>
                  <span className="text-muted-foreground">
                    <strong className="text-foreground font-bold">{stats.mediumSolved}</strong> / {stats.totalMedium}
                  </span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden border border-border">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (stats.mediumSolved / (stats.totalMedium || 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Hard */}
              <div className="space-y-1.5 p-3.5 rounded-lg border border-border bg-secondary/30">
                <div className="flex justify-between items-center text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-rose-500" />
                    <span className="font-bold text-foreground">TIER 3 // HARD</span>
                  </div>
                  <span className="text-muted-foreground">
                    <strong className="text-foreground font-bold">{stats.hardSolved}</strong> / {stats.totalHard}
                  </span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden border border-border">
                  <div
                    className="h-full bg-rose-500 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (stats.hardSolved / (stats.totalHard || 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* LeetCode Contributions Heatmap at bottom */}
      {stats && stats.contributions && (
        <ContributionsHeatmap
          title="LeetCode Problem-Solving Matrix"
          subtitle="Real-time synchronized submission heatmap, active streaks, and algorithm solve calendar."
          icon={Code2}
          platform="leetcode"
          username={username}
          contributions={stats.contributions}
          total={stats.totalSubmissionsYear || stats.totalSolved || 0}
          streak={stats.streak || 0}
          maxStreak={stats.maxStreak || 0}
          activeDays={stats.activeDays || 0}
          unitName="submissions"
          colorTheme="brand"
        />
      )}
    </div>
  );
}
