"use client";

import { useEffect, useState } from "react";
import { habitsApi, Habit } from "@/api/client";
import { HabitList } from "@/features/habits/components/HabitList";
import { HabitForm } from "@/features/habits/components/HabitForm";
import { Activity, Flame, Loader2 } from "@/components/ui/google-icon";

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHabits() {
      try {
        const data = await habitsApi.getHabits();
        setHabits(data || []);
      } catch (err) {
        console.error("Failed to load habits:", err);
      } finally {
        setLoading(false);
      }
    }
    loadHabits();
  }, []);

  const handleHabitCreated = (newHabit: Habit) => {
    setHabits((prev) => [newHabit, ...prev]);
  };

  const handleHabitUpdated = (updated: Habit) => {
    setHabits((prev) => prev.map((h) => (h._id === updated._id ? updated : h)));
  };

  const handleHabitDeleted = (id: string) => {
    setHabits((prev) => prev.filter((h) => h._id !== id));
  };

  const isCompletedToday = (completions: string[]) => {
    const today = new Date().setHours(0, 0, 0, 0);
    return completions?.some((d) => new Date(d).setHours(0, 0, 0, 0) === today);
  };

  const completedTodayCount = habits.filter((h) => isCompletedToday(h.completions)).length;
  const maxStreak = habits.length > 0 ? Math.max(...habits.map((h) => h.streak || 0)) : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Elevated Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono border border-border bg-secondary text-muted-foreground">
              <Activity className="h-3 w-3 text-amber-500" />
              WORKSPACE // DAILY CADENCE & HABITS
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold tracking-tight text-foreground">
            Engineering Habits & Daily Cadence
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Build consistency with code reviews, practice routines, and compound momentum.
          </p>
        </div>

        {/* Glanceable Metrics Chips */}
        {!loading && habits.length > 0 && (
          <div className="flex items-center gap-2 sm:self-center">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card shadow-xs">
              <span className="text-[11px] font-mono text-muted-foreground">Today:</span>
              <span className="text-xs font-mono font-bold text-foreground">
                {completedTodayCount}/{habits.length}
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 font-semibold flex items-center gap-1">
                <Flame className="h-3 w-3" />
                {maxStreak}d Streak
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
            <HabitForm onHabitCreated={handleHabitCreated} />
          </div>
          <div className="lg:col-span-8 space-y-4">
            <HabitList
              habits={habits}
              onHabitUpdated={handleHabitUpdated}
              onHabitDeleted={handleHabitDeleted}
            />
          </div>
        </div>
      )}
    </div>
  );
}
