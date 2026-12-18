"use client";

import { Card, CardContent } from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { Trash2, CheckCircle2, Target, Clock } from "@/components/ui/google-icon";
import { goalsApi, Goal } from "../../../api/client";
import { toast } from "sonner";
import { format } from "date-fns";
import { useState } from "react";

interface GoalListProps {
  goals: Goal[];
  onGoalUpdated: (updated: Goal) => void;
  onGoalDeleted: (id: string) => void;
}

export function GoalList({ goals, onGoalUpdated, onGoalDeleted }: GoalListProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleUpdateProgress = async (goal: Goal, increment: number) => {
    const newProgress = Math.min(100, Math.max(0, goal.progress + increment));
    setUpdatingId(goal._id);
    try {
      const updated = await goalsApi.updateProgress(goal._id, newProgress);
      onGoalUpdated(updated);
      toast.success(`Milestone progress: ${newProgress}%`);
    } catch {
      toast.error("Failed to update goal progress");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await goalsApi.deleteGoal(id);
      onGoalDeleted(id);
      toast.success("Goal deleted");
    } catch {
      toast.error("Failed to delete goal");
    }
  };

  const completedGoalsCount = goals.filter((g) => g.isCompleted || g.progress >= 100).length;
  const avgProgress = goals.length > 0 ? Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / goals.length) : 0;

  return (
    <Card className="h-full border border-border bg-card overflow-hidden">
      {/* Top Header */}
      <div className="p-4 sm:p-5 border-b border-border bg-secondary/30">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <div>
            <h2 className="text-base font-bold tracking-tight text-foreground">
              Goals & Milestones
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {completedGoalsCount} of {goals.length} goals achieved
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1 rounded-md border border-border bg-secondary text-xs">
              <Target className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-foreground font-bold">{avgProgress}%</span>
              <span className="text-muted-foreground text-xs">Avg Completion</span>
            </div>
          </div>
        </div>
      </div>

      <CardContent className="p-4 sm:p-5">
        {goals.length === 0 ? (
          <div className="text-center py-16 flex flex-col items-center justify-center gap-2">
            <div className="h-10 w-10 rounded-lg bg-secondary border border-border flex items-center justify-center text-muted-foreground">
              <Target className="h-5 w-5" />
            </div>
            <p className="text-xs text-muted-foreground">
              No active goals set. Add a weekly or monthly target on the left to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {goals.map((goal) => {
              const isUpdating = updatingId === goal._id;
              const isDone = goal.isCompleted || goal.progress >= 100;

              return (
                <div
                  key={goal._id}
                  className={`space-y-3 p-4 rounded-lg border transition-all ${
                    isDone
                      ? "border-border bg-secondary/30"
                      : "border-border bg-secondary/40 hover:border-foreground/30"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary border border-border text-foreground font-medium">
                          {goal.type} Goal
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Due {format(new Date(goal.targetDate), "MMM dd, yyyy")}
                        </span>
                      </div>
                      <h3
                        className={`font-semibold text-sm tracking-tight ${
                          isDone ? "line-through text-muted-foreground" : "text-foreground"
                        }`}
                      >
                        {goal.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isDone && (
                        <span className="text-xs text-foreground bg-secondary px-2 py-0.5 rounded border border-border font-medium flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Achieved
                        </span>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-secondary rounded transition-colors"
                        onClick={() => handleDelete(goal._id)}
                        title="Delete goal"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-muted-foreground text-xs">Progress</span>
                      <span className="font-semibold text-foreground">
                        {goal.progress}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden border border-border">
                      <div
                        className="h-full bg-foreground rounded-full transition-all duration-500"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Action Increment Buttons */}
                  <div className="flex justify-end gap-2 pt-2 border-t border-border">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUpdateProgress(goal, 10)}
                      disabled={isUpdating || isDone}
                      className="text-xs h-7 px-2.5"
                    >
                      +10%
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUpdateProgress(goal, 25)}
                      disabled={isUpdating || isDone}
                      className="text-xs h-7 px-2.5"
                    >
                      +25%
                    </Button>
                    {!isDone && (
                      <Button
                        size="sm"
                        onClick={() => handleUpdateProgress(goal, 100 - goal.progress)}
                        disabled={isUpdating}
                        className="text-xs h-7 px-3 font-semibold"
                      >
                        Complete
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

