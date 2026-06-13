"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { updateUserIntegration } from "@/actions/user";
import { Code2, Target, Award, ShieldAlert, ArrowRight, Settings, Percent, Trophy } from "lucide-react";
import { toast } from "sonner";

interface LeetCodeViewProps {
  initialUsername?: string;
  initialStats?: any;
}

export function LeetCodeView({ initialUsername, initialStats }: LeetCodeViewProps) {
  const [username, setUsername] = useState(initialUsername || "");
  const [isPending, startTransition] = useTransition();
  const [isEditing, setIsEditing] = useState(!initialUsername);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    startTransition(async () => {
      const result = await updateUserIntegration({ leetcodeUsername: username.trim() });
      if (result.success) {
        toast.success("LeetCode profile linked successfully!");
        setIsEditing(false);
      } else {
        toast.error("Failed to link profile. Try again.");
      }
    });
  };

  const handleUnlink = () => {
    startTransition(async () => {
      const result = await updateUserIntegration({ leetcodeUsername: "" });
      if (result.success) {
        toast.success("LeetCode profile unlinked.");
        setUsername("");
        setIsEditing(true);
      } else {
        toast.error("Failed to unlink profile.");
      }
    });
  };

  if (isEditing) {
    return (
      <div className="max-w-md mx-auto mt-12">
        <Card className="border-t-4 border-t-yellow-500 shadow-lg animate-in fade-in-50 zoom-in-95 duration-200">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Code2 className="h-6 w-6 text-yellow-500" />
              <CardTitle>Link LeetCode Account</CardTitle>
            </div>
            <CardDescription>
              Connect your LeetCode profile to view your coding challenges, acceptance rates, difficulty breakdowns, and rankings.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Input
                  type="text"
                  placeholder="Enter your LeetCode username (e.g., lc_dev)"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={isPending}
                  required
                  className="w-full"
                />
              </div>
              <Button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-semibold flex items-center justify-center gap-2" disabled={isPending}>
                {isPending ? "Connecting..." : "Connect LeetCode"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">LeetCode Dashboard</h1>
          <p className="text-muted-foreground">
            Track solved problems, acceptance rates, and analytics for <span className="font-semibold text-foreground">@{initialUsername}</span>.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleUnlink} disabled={isPending} className="flex items-center gap-2">
          <Settings className="h-4 w-4" />
          Disconnect
        </Button>
      </div>

      {!initialStats ? (
        <Card className="border-red-200 bg-red-50/50 dark:bg-red-950/10">
          <CardContent className="py-6 flex items-center gap-3 text-red-800 dark:text-red-300">
            <ShieldAlert className="h-5 w-5 flex-shrink-0" />
            <p className="text-sm">
              We couldn't fetch data for user <strong>@{initialUsername}</strong>. Double check that the username exists and is public on LeetCode.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {/* Summary Cards */}
          <div className="md:col-span-1 space-y-6">
            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Solved Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-3xl font-bold">{initialStats.totalSolved}</span>
                  <span className="text-sm text-muted-foreground">/ {initialStats.totalQuestions} solved</span>
                </div>
                <Progress 
                  value={(initialStats.totalSolved / initialStats.totalQuestions) * 100} 
                  className="h-2 bg-muted [&>div]:bg-yellow-500" 
                />
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardContent className="pt-6 grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Trophy className="h-3.5 w-3.5 text-yellow-500" />
                    Global Rank
                  </span>
                  <p className="text-lg font-bold">
                    {initialStats.ranking ? initialStats.ranking.toLocaleString() : "N/A"}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Percent className="h-3.5 w-3.5 text-primary" />
                    Acceptance Rate
                  </span>
                  <p className="text-lg font-bold">{initialStats.acceptanceRate}%</p>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardContent className="pt-6 flex justify-between items-center">
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">Contribution Points</span>
                  <p className="text-lg font-bold">{initialStats.contributionPoints || 0}</p>
                </div>
                <Award className="h-10 w-10 text-yellow-500/20" />
              </CardContent>
            </Card>
          </div>

          {/* Difficulty Breakdown */}
          <Card className="md:col-span-2 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Difficulty Breakdown
              </CardTitle>
              <CardDescription>Performance segmented by complexity levels.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Easy */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-green-600 dark:text-green-400">Easy</span>
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">{initialStats.easySolved}</strong> / {initialStats.totalEasy}
                  </span>
                </div>
                <Progress 
                  value={(initialStats.easySolved / initialStats.totalEasy) * 100} 
                  className="h-2.5 bg-muted [&>div]:bg-green-500" 
                />
              </div>

              {/* Medium */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-yellow-600 dark:text-yellow-400">Medium</span>
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">{initialStats.mediumSolved}</strong> / {initialStats.totalMedium}
                  </span>
                </div>
                <Progress 
                  value={(initialStats.mediumSolved / initialStats.totalMedium) * 100} 
                  className="h-2.5 bg-muted [&>div]:bg-yellow-500" 
                />
              </div>

              {/* Hard */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-red-600 dark:text-red-400">Hard</span>
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">{initialStats.hardSolved}</strong> / {initialStats.totalHard}
                  </span>
                </div>
                <Progress 
                  value={(initialStats.hardSolved / initialStats.totalHard) * 100} 
                  className="h-2.5 bg-muted [&>div]:bg-red-500" 
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
