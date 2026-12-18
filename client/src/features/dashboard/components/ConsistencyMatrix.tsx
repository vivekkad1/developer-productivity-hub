"use client";

import { useMemo, useState } from "react";
import { Flame, Calendar, Activity } from "@/components/ui/google-icon";
import { Task, Habit } from "@/api/client";

interface ConsistencyMatrixProps {
  tasks: Task[];
  habits: Habit[];
}

interface DayData {
  date: Date;
  dateStr: string;
  count: number;
  isToday: boolean;
}

export function ConsistencyMatrix({ tasks, habits }: ConsistencyMatrixProps) {
  const [hoveredDay, setHoveredDay] = useState<DayData | null>(null);

  // Generate last 35 days (5 weeks)
  const days: DayData[] = useMemo(() => {
    const list: DayData[] = [];
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    // Activity map by YYYY-MM-DD
    const activityMap: Record<string, number> = {};

    // Count completed tasks
    tasks.forEach((task) => {
      if (task.isCompleted && task.updatedAt) {
        try {
          const dObj = new Date(task.updatedAt);
          if (!isNaN(dObj.getTime())) {
            const d = dObj.toISOString().split("T")[0];
            activityMap[d] = (activityMap[d] || 0) + 1;
          }
        } catch {}
      }
    });

    // Count habit completions
    habits.forEach((habit) => {
      habit.completions?.forEach((comp) => {
        try {
          const dObj = new Date(comp);
          if (!isNaN(dObj.getTime())) {
            const d = dObj.toISOString().split("T")[0];
            activityMap[d] = (activityMap[d] || 0) + 1;
          }
        } catch {}
      });
    });

    for (let i = 34; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = d.toISOString().split("T")[0];
      const isToday = i === 0;

      list.push({
        date: d,
        dateStr: iso,
        count: activityMap[iso] || 0,
        isToday,
      });
    }

    return list;
  }, [tasks, habits]);

  // Compute active days & streak
  const activeDaysCount = useMemo(() => {
    return days.filter((d) => d.count > 0).length;
  }, [days]);

  // Current streak (consecutive days leading up to today with count > 0)
  const currentStreak = useMemo(() => {
    let streak = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i].count > 0) {
        streak++;
      } else if (i === days.length - 1) {
        // If today has 0 count yet, check yesterday to keep streak unbroken
        continue;
      } else {
        break;
      }
    }
    return streak;
  }, [days]);

  const getColorClass = (count: number) => {
    if (count === 0) return "bg-muted/60 border-border hover:border-foreground/30";
    if (count === 1) return "bg-zinc-300 border-zinc-400 dark:bg-zinc-700 dark:border-zinc-600 hover:opacity-80";
    if (count === 2) return "bg-zinc-500 border-zinc-600 dark:bg-zinc-500 dark:border-zinc-400 hover:opacity-80";
    if (count === 3) return "bg-zinc-700 border-zinc-800 dark:bg-zinc-300 dark:border-zinc-200 hover:opacity-80";
    return "bg-primary border-primary shadow-xs";
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xl transition-all hover:border-foreground/20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary border border-border text-foreground">
            <Activity className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-foreground tracking-wide uppercase">
              Momentum Matrix
            </h3>
            <p className="text-[11px] text-muted-foreground">
              35-day consistency & focus log
            </p>
          </div>
        </div>

        {/* Streaks metrics */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-secondary border border-border text-xs">
            <Flame className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="font-semibold text-foreground">{currentStreak}</span>
            <span className="text-muted-foreground text-[10px]">day streak</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-secondary border border-border text-xs">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="font-semibold text-foreground">{activeDaysCount}</span>
            <span className="text-muted-foreground text-[10px]">active days</span>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="py-4">
        <div className="grid grid-flow-col grid-rows-5 gap-1.5 justify-start sm:justify-between overflow-x-auto pb-1">
          {days.map((day, idx) => {
            return (
              <div
                key={idx}
                onMouseEnter={() => setHoveredDay(day)}
                onMouseLeave={() => setHoveredDay(null)}
                className={`h-4 w-4 sm:h-5 sm:w-5 rounded-[4px] border transition-all cursor-pointer ${getColorClass(
                  day.count
                )} ${day.isToday ? "ring-1 ring-ring" : ""}`}
              />
            );
          })}
        </div>

        {/* Dynamic Hover Details / Legend */}
        <div className="mt-3 pt-2 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
          <div>
            {hoveredDay ? (
              <span className="text-foreground font-mono">
                {hoveredDay.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}:{" "}
                <strong className="text-foreground font-semibold">
                  {hoveredDay.count} {hoveredDay.count === 1 ? "activity" : "activities"}
                </strong>
                {hoveredDay.isToday ? " (Today)" : ""}
              </span>
            ) : (
              <span className="text-muted-foreground font-mono">
                Hover over a block to view daily focus
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[10px] text-muted-foreground">Less</span>
            <span className="h-2.5 w-2.5 rounded-[2px] bg-muted/60 border border-border" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-zinc-300 dark:bg-zinc-700 border border-border" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-zinc-500 dark:bg-zinc-500 border border-border" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-primary border border-primary" />
            <span className="text-[10px] text-muted-foreground">More</span>
          </div>
        </div>
      </div>
    </div>
  );
}
