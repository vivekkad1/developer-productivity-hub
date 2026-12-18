"use client";

import { useState } from "react";
import { Flame, CheckCircle2, Circle, Plus, ArrowUpRight } from "@/components/ui/google-icon";
import { Habit, habitsApi } from "@/api/client";
import { toast } from "sonner";
import Link from "next/link";

interface HabitRitualsProps {
  habits: Habit[];
  onHabitsUpdated: (updated: Habit[]) => void;
}

export function HabitRituals({ habits, onHabitsUpdated }: HabitRitualsProps) {
  const [newTitle, setNewTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const isCompletedToday = (habit: Habit) => {
    return habit.completions?.some((d) => {
      const date = new Date(d);
      return date >= todayStart && date <= todayEnd;
    });
  };

  const completedTodayCount = habits.filter(isCompletedToday).length;

  const handleToggleHabit = async (habit: Habit) => {
    try {
      const updated = await habitsApi.toggleHabit(habit._id);
      const newHabits = habits.map((h) => (h._id === habit._id ? updated : h));
      onHabitsUpdated(newHabits);
      toast.success(
        isCompletedToday(updated)
          ? `Habit completed! Streak: ${updated.streak} days 🔥`
          : "Habit uncompleted for today"
      );
    } catch {
      toast.error("Failed to toggle habit");
    }
  };

  const handleAddHabit = async (titleToAdd?: string) => {
    const title = (titleToAdd || newTitle).trim();
    if (!title || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const created = await habitsApi.createHabit(title);
      onHabitsUpdated([created, ...habits]);
      setNewTitle("");
      toast.success("New routine habit added");
    } catch {
      toast.error("Failed to add habit");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xl transition-all hover:border-foreground/20">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary border border-border text-foreground">
            <Flame className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-foreground tracking-wide uppercase">
              Daily Rituals & Streaks
            </h3>
            <p className="text-[11px] text-muted-foreground">
              {completedTodayCount} of {habits.length} rituals completed today
            </p>
          </div>
        </div>

        <Link
          href="/habits"
          className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <span>All Rituals</span>
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Quick Add Habit */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAddHabit();
        }}
        className="mt-4 flex items-center gap-2"
      >
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="New daily habit... (e.g. Read 15m tech docs)"
          className="flex-1 bg-background border border-input rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-all"
        />
        <button
          type="submit"
          disabled={!newTitle.trim() || isSubmitting}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>
      </form>

      {/* Quick suggestion chips if 0 habits */}
      {habits.length === 0 && (
        <div className="mt-3 flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] text-muted-foreground font-mono">
            Ideas:
          </span>
          {["Solve 1 LeetCode", "Code Review 1 PR", "Read 15m Docs"].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => handleAddHabit(chip)}
              className="text-[10px] px-2 py-0.5 rounded-full border border-border bg-secondary text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors cursor-pointer"
            >
              +{chip}
            </button>
          ))}
        </div>
      )}

      {/* Habits List */}
      <div className="mt-3 space-y-2 max-h-64 overflow-y-auto pr-1">
        {habits.length === 0 ? (
          <div className="py-7 text-center rounded-xl border border-dashed border-border bg-secondary/20">
            <Flame className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
            <p className="text-xs text-muted-foreground font-medium">
              No rituals configured yet. Start a daily routine to build momentum.
            </p>
          </div>
        ) : (
          habits.map((habit) => {
            const done = isCompletedToday(habit);
            return (
              <div
                key={habit._id}
                onClick={() => handleToggleHabit(habit)}
                className={`group flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                  done
                    ? "border-border bg-secondary/30 text-muted-foreground"
                    : "border-border bg-secondary/50 hover:bg-secondary hover:border-foreground/20 text-foreground"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button type="button" className="shrink-0 text-muted-foreground group-hover:text-foreground transition-colors">
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-primary fill-primary/20" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
                  </button>
                  <span className={`text-xs truncate ${done ? "line-through text-muted-foreground" : "font-medium"}`}>
                    {habit.title}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded border border-border bg-card text-muted-foreground">
                    <Flame className="h-3 w-3 text-muted-foreground" />
                    {habit.streak}d
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
