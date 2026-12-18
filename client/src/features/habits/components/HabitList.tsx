"use client";

import { Card, CardContent } from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { Trash2, CheckCircle2, Zap, Activity } from "@/components/ui/google-icon";
import { habitsApi, Habit } from "../../../api/client";
import { toast } from "sonner";
import { useState } from "react";

interface HabitListProps {
  habits: Habit[];
  onHabitUpdated: (updated: Habit) => void;
  onHabitDeleted: (id: string) => void;
}

export function HabitList({ habits, onHabitUpdated, onHabitDeleted }: HabitListProps) {
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const handleToggle = async (id: string) => {
    setTogglingId(id);
    try {
      const updated = await habitsApi.toggleHabit(id);
      onHabitUpdated(updated);
      toast.success("Habit routine updated");
    } catch {
      toast.error("Failed to update habit");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await habitsApi.deleteHabit(id);
      onHabitDeleted(id);
      toast.success("Habit routine deleted");
    } catch {
      toast.error("Failed to delete habit");
    }
  };

  const isCompletedToday = (completions: string[]) => {
    const today = new Date().setHours(0, 0, 0, 0);
    return completions?.some((d) => new Date(d).setHours(0, 0, 0, 0) === today);
  };

  const completedTodayCount = habits.filter((h) => isCompletedToday(h.completions)).length;
  const maxStreak = habits.length > 0 ? Math.max(...habits.map((h) => h.streak || 0)) : 0;

  return (
    <Card className="h-full border border-border bg-card overflow-hidden">
      {/* Top Header */}
      <div className="p-4 sm:p-5 border-b border-border bg-secondary/30">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <div>
            <h2 className="text-base font-bold tracking-tight text-foreground">
              Habits
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {completedTodayCount} of {habits.length} completed today
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1 rounded-md border border-border bg-secondary text-xs">
              <span className="text-foreground font-bold">{maxStreak}d</span>
              <span className="text-muted-foreground text-xs">Best Streak</span>
            </div>
          </div>
        </div>
      </div>

      <CardContent className="p-4 sm:p-5">
        {habits.length === 0 ? (
          <div className="text-center py-16 flex flex-col items-center justify-center gap-2">
            <div className="h-10 w-10 rounded-lg bg-secondary border border-border flex items-center justify-center text-muted-foreground">
              <Activity className="h-5 w-5" />
            </div>
            <p className="text-xs text-muted-foreground">
              No habits tracked yet. Add a daily habit on the left to start building your streak.
            </p>
          </div>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2">
            {habits.map((habit) => {
              const completed = isCompletedToday(habit.completions);
              const isToggling = togglingId === habit._id;

              return (
                <div
                  key={habit._id}
                  className={`flex flex-col justify-between p-4 rounded-lg border transition-all ${
                    completed
                      ? "border-border bg-secondary/30"
                      : "border-border bg-secondary/40 hover:border-foreground/30"
                  }`}
                >
                  <div className="flex justify-between items-start gap-2 mb-3">
                    <div>
                      <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                        Daily Habit
                      </span>
                      <h3 className="font-medium text-sm text-foreground mt-0.5 tracking-tight">
                        {habit.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground bg-secondary border border-border px-2.5 py-0.5 rounded shrink-0">
                      <span>{habit.streak}d streak</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border">
                    <Button
                      variant={completed ? "secondary" : "default"}
                      size="sm"
                      className="flex-1 text-xs cursor-pointer font-semibold"
                      onClick={() => handleToggle(habit._id)}
                      disabled={isToggling}
                    >
                      {completed ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-foreground" />
                          Done for today
                        </>
                      ) : (
                        <>
                          <Zap className="h-3.5 w-3.5 mr-1.5" />
                          Mark Done
                        </>
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-secondary rounded transition-colors"
                      onClick={() => handleDelete(habit._id)}
                      title="Delete habit"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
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

