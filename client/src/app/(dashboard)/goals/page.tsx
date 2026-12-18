"use client";

import { useEffect, useState } from "react";
import { goalsApi, Goal } from "@/api/client";
import { GoalList } from "@/features/goals/components/GoalList";
import { GoalForm } from "@/features/goals/components/GoalForm";
import { Target, Loader2, Award } from "@/components/ui/google-icon";

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadGoals() {
      try {
        const data = await goalsApi.getGoals();
        setGoals(data || []);
      } catch (err) {
        console.error("Failed to load goals:", err);
      } finally {
        setLoading(false);
      }
    }
    loadGoals();
  }, []);

  const handleGoalCreated = (newGoal: Goal) => {
    setGoals((prev) => [newGoal, ...prev]);
  };

  const handleGoalUpdated = (updated: Goal) => {
    setGoals((prev) => prev.map((g) => (g._id === updated._id ? updated : g)));
  };

  const handleGoalDeleted = (id: string) => {
    setGoals((prev) => prev.filter((g) => g._id !== id));
  };

  const achievedCount = goals.filter((g) => g.isCompleted || g.progress >= 100).length;
  const avgProgress = goals.length > 0 ? Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / goals.length) : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Elevated Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono border border-border bg-secondary text-muted-foreground">
              <Target className="h-3 w-3 text-sky-500" />
              WORKSPACE // MILESTONES & TARGETS
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold tracking-tight text-foreground">
            Goals & Engineering Milestones
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Establish weekly objectives, measure progress velocity, and hit project releases.
          </p>
        </div>

        {/* Glanceable Metrics Chips */}
        {!loading && goals.length > 0 && (
          <div className="flex items-center gap-2 sm:self-center">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card shadow-xs">
              <span className="text-[11px] font-mono text-muted-foreground">Achieved:</span>
              <span className="text-xs font-mono font-bold text-foreground">
                {achievedCount}/{goals.length}
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-500 border border-sky-500/20 font-semibold">
                {avgProgress}% Avg
              </span>
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-foreground" />
        </div>
      ) : (
        <div className="grid gap-6 grid-cols-1 lg:grid-cols-12 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-4">
            <GoalForm onGoalCreated={handleGoalCreated} />
          </div>
          <div className="lg:col-span-8 space-y-4">
            <GoalList
              goals={goals}
              onGoalUpdated={handleGoalUpdated}
              onGoalDeleted={handleGoalDeleted}
            />
          </div>
        </div>
      )}
    </div>
  );
}
