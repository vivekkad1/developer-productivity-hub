"use client";

import { Target, ArrowUpRight, CheckCircle2 } from "@/components/ui/google-icon";
import { Goal, goalsApi } from "@/api/client";
import { toast } from "sonner";
import Link from "next/link";

interface MilestoneHorizonProps {
  goals: Goal[];
  onGoalsUpdated: (updated: Goal[]) => void;
}

export function MilestoneHorizon({ goals, onGoalsUpdated }: MilestoneHorizonProps) {
  const activeGoals = goals.filter((g) => !g.isCompleted);

  const handleProgressBump = async (goal: Goal, amount: number) => {
    const newProgress = Math.min(100, (goal.progress || 0) + amount);
    try {
      const updated = await goalsApi.updateProgress(goal._id, newProgress);
      onGoalsUpdated(goals.map((g) => (g._id === goal._id ? updated : g)));
      toast.success(
        newProgress >= 100
          ? `Milestone "${goal.title}" reached! 🎯`
          : `Progress updated to ${newProgress}%`
      );
    } catch {
      toast.error("Failed to update milestone progress");
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xl transition-all hover:border-foreground/20">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary border border-border text-foreground">
            <Target className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-foreground tracking-wide uppercase">
              Milestone Horizon
            </h3>
            <p className="text-[11px] text-muted-foreground">
              {activeGoals.length} engineering goals in flight
            </p>
          </div>
        </div>

        <Link
          href="/goals"
          className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <span>All Goals</span>
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {activeGoals.length === 0 ? (
          <div className="py-7 text-center rounded-xl border border-dashed border-border bg-secondary/20">
            <Target className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
            <p className="text-xs text-muted-foreground font-medium">
              No active milestones in flight.
            </p>
            <Link
              href="/goals"
              className="mt-2 inline-flex items-center gap-1 text-xs text-foreground hover:underline underline-offset-4"
            >
              Set your first weekly milestone →
            </Link>
          </div>
        ) : (
          activeGoals.slice(0, 3).map((goal) => (
            <div
              key={goal._id}
              className="p-3 rounded-xl border border-border bg-secondary/40 hover:border-foreground/20 transition-all space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground truncate max-w-[200px]">
                  {goal.title}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {goal.progress}%
                </span>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden border border-border">
                <div
                  className="h-full bg-primary transition-all duration-300 rounded-full"
                  style={{ width: `${goal.progress}%` }}
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] text-muted-foreground font-mono">
                  {goal.type || "Weekly"}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleProgressBump(goal, 10)}
                    className="px-2 py-0.5 rounded text-[10px] font-mono border border-border bg-secondary text-foreground hover:bg-muted transition-colors cursor-pointer"
                  >
                    +10%
                  </button>
                  <button
                    onClick={() => handleProgressBump(goal, 100 - goal.progress)}
                    className="px-2 py-0.5 rounded text-[10px] font-medium border border-border bg-secondary text-foreground hover:bg-muted transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    <span>Done</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
