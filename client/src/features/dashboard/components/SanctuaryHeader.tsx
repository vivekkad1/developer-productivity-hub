"use client";

import { useState, useEffect } from "react";
import { Terminal, Clock, Flame, CheckCircle2, Target, Code2, Play } from "@/components/ui/google-icon";
import { UserProfile } from "@/api/client";

interface SanctuaryHeaderProps {
  user: UserProfile | null;
  productivityScore: number;
  completedTasks: number;
  totalTasks: number;
  habitStreak: number;
  activeGoals: number;
  problemsSolved: number;
  onStartFocus?: () => void;
}

const QUOTES = [
  { text: "Simplicity is prerequisite for reliability.", author: "Edsger W. Dijkstra" },
  { text: "First, solve the problem. Then, write the code.", author: "John Johnson" },
  { text: "Focus is a muscle. Practice deep work without interruptions.", author: "Cal Newport" },
  { text: "Make it work, make it right, make it fast.", author: "Kent Beck" },
  { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
];

export function SanctuaryHeader({
  user,
  productivityScore,
  completedTasks,
  totalTasks,
  habitStreak,
  activeGoals,
  problemsSolved,
  onStartFocus,
}: SanctuaryHeaderProps) {
  const [time, setTime] = useState<string>("");
  const [dateStr, setDateStr] = useState<string>("");
  const [greeting, setGreeting] = useState<string>(() => {
    const h = new Date().getHours();
    return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  });
  const [quoteIndex, setQuoteIndex] = useState<number>(0);

  useEffect(() => {
    // Clock update
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
      setDateStr(
        now.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        })
      );

      const hour = now.getHours();
      if (hour < 12) setGreeting("Good morning");
      else if (hour < 18) setGreeting("Good afternoon");
      else setGreeting("Good evening");
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    // Pick a quote based on day
    const dayIndex = new Date().getDay() % QUOTES.length;
    setQuoteIndex(dayIndex);

    return () => clearInterval(interval);
  }, []);

  const displayName = user?.name ? user.name.split(" ")[0] : "Developer";
  const activeQuote = QUOTES[quoteIndex];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 sm:p-7 shadow-xl backdrop-blur-xl">
      {/* Decorative top accent glow */}
      <div className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-foreground/20 to-transparent" />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left: Inspiring greeting & quote */}
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border border-border bg-secondary text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Focus Sanctuary
            </span>
            <span className="text-xs font-mono text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3 text-muted-foreground" />
              {dateStr || "Today"} • {time || "00:00"}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            {greeting},{" "}
            <span className="text-muted-foreground">{displayName}</span>
          </h1>

          <p className="text-xs sm:text-sm text-muted-foreground flex items-center gap-2 italic">
            <Terminal className="h-3.5 w-3.5 text-muted-foreground shrink-0 not-italic" />
            <span>&ldquo;{activeQuote.text}&rdquo;</span>
            <span className="text-muted-foreground not-italic">— {activeQuote.author}</span>
          </p>
        </div>

        {/* Right: Quick Focus Trigger */}
        <div className="flex items-center gap-3 self-start lg:self-center shrink-0">
          {onStartFocus && (
            <button
              onClick={onStartFocus}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Enter Deep Work</span>
            </button>
          )}
        </div>
      </div>

      {/* Quick Capsule Metrics Bar */}
      <div className="mt-6 pt-5 border-t border-border grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
        {/* 1. Momentum */}
        <div className="flex items-center gap-3 p-2.5 rounded-xl border border-border bg-secondary/40 hover:border-foreground/20 transition-colors">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-foreground font-mono text-xs font-bold shrink-0">
            {productivityScore}%
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Momentum</p>
            <p className="text-xs font-semibold text-foreground truncate">
              {productivityScore === 0 ? "Clean Slate" : `${productivityScore}% Today`}
            </p>
          </div>
        </div>

        {/* 2. Tasks */}
        <div className="flex items-center gap-3 p-2.5 rounded-xl border border-border bg-secondary/40 hover:border-foreground/20 transition-colors">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-muted-foreground shrink-0">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Tasks</p>
            <p className="text-xs font-semibold text-foreground truncate">
              {completedTasks} / {totalTasks} Done
            </p>
          </div>
        </div>

        {/* 3. Streaks */}
        <div className="flex items-center gap-3 p-2.5 rounded-xl border border-border bg-secondary/40 hover:border-foreground/20 transition-colors">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-muted-foreground shrink-0">
            <Flame className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Streak</p>
            <p className="text-xs font-semibold text-foreground truncate">
              {habitStreak} Days
            </p>
          </div>
        </div>

        {/* 4. Milestones */}
        <div className="flex items-center gap-3 p-2.5 rounded-xl border border-border bg-secondary/40 hover:border-foreground/20 transition-colors">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-muted-foreground shrink-0">
            <Target className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Milestones</p>
            <p className="text-xs font-semibold text-foreground truncate">
              {activeGoals} Active
            </p>
          </div>
        </div>

        {/* 5. Algorithms / LeetCode */}
        <div className="col-span-2 sm:col-span-4 lg:col-span-1 flex items-center gap-3 p-2.5 rounded-xl border border-border bg-secondary/40 hover:border-foreground/20 transition-colors">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-muted-foreground shrink-0">
            <Code2 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">LeetCode</p>
            <p className="text-xs font-semibold text-foreground truncate">
              {problemsSolved > 0 ? `${problemsSolved} Solved` : "0 Solved"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
