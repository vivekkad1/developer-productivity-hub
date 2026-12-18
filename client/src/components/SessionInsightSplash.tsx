"use client";

import { useEffect, useState, useMemo } from "react";
import { Terminal } from "@/components/ui/google-icon";
import { cn } from "@/lib/utils";

export const SHORT_INSIGHTS = [
  "Small daily commits compound into massive breakthroughs.",
  "Write code for humans first, machines second.",
  "Consistency beats intensity. Build unbroken momentum.",
  "The best code is the simplest code that works.",
  "Debug with patience. Refactor with confidence.",
  "Ship early, measure accurately, iterate often.",
  "Clean architecture makes great code effortless.",
  "Done is better than perfect. Keep shipping.",
  "Focus is saying no to good distractions.",
  "Great engineers prevent complexity before writing it.",
  "Understand the problem before touching the keyboard.",
  "30 minutes of daily focus outlasts weekend sprints.",
  "Delete unused code. Less surface area, fewer bugs.",
  "Test your edge cases today. Sleep peacefully tonight.",
];

export function getTodayShortInsight(): string {
  const today = new Date();
  const dayIndex = today.getFullYear() * 366 + today.getMonth() * 31 + today.getDate();
  return SHORT_INSIGHTS[dayIndex % SHORT_INSIGHTS.length];
}

export function SessionInsightSplash() {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  const insight = useMemo(() => getTodayShortInsight(), []);

  useEffect(() => {
    // Check if page is being reloaded or if insight was already displayed in this browser session
    try {
      const navEntry = window.performance?.getEntriesByType?.("navigation")?.[0] as
        | PerformanceNavigationTiming
        | undefined;
      const isReload = navEntry?.type === "reload";
      const alreadyShown =
        typeof window !== "undefined" &&
        sessionStorage.getItem("devhub_insight_shown") === "true";

      if (alreadyShown || isReload) {
        sessionStorage.setItem("devhub_insight_shown", "true");
        setVisible(false);
        return;
      }

      // Mark as shown for subsequent reloads
      sessionStorage.setItem("devhub_insight_shown", "true");
    } catch {
      // ignore
    }

    // Keep the background blurred and display the insight for 3 seconds on first entry
    const timer = setTimeout(() => {
      setFadeOut(true);
      const cleanupTimer = setTimeout(() => {
        setVisible(false);
      }, 600);
      return () => clearTimeout(cleanupTimer);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      id="devhub-session-insight-splash"
      className={cn(
        "fixed inset-0 z-50 flex flex-col items-center justify-center p-6",
        "bg-background/60 dark:bg-background/70 backdrop-blur-2xl transition-all duration-700 ease-out",
        fadeOut ? "opacity-0 pointer-events-none" : "opacity-100"
      )}
      style={{
        backdropFilter: "blur(28px)",
        WebkitBackdropFilter: "blur(28px)",
        willChange: "opacity, backdrop-filter",
      }}
    >
      {/* Background dot grid pattern */}
      <div className="fixed inset-0 pointer-events-none bg-grid-pattern opacity-25 z-0" />

      <div className="relative z-10 w-full max-w-lg mx-auto flex flex-col items-center text-center space-y-6">
        {/* Brand mark */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground text-background font-bold shadow-md">
            <Terminal className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-extrabold text-sm tracking-tight text-foreground leading-none">
              DevHub
            </span>
            <span className="text-[10px] text-muted-foreground font-mono">
              Productivity OS
            </span>
          </div>
        </div>

        {/* Central Insight Box */}
        <div className="w-full rounded-2xl border border-border bg-card/95 backdrop-blur-md p-6 sm:p-8 shadow-2xl text-card-foreground space-y-4 animate-in fade-in zoom-in-95 duration-300">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/80 px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Daily Developer Insight</span>
          </div>

          <blockquote className="text-lg sm:text-xl font-semibold text-foreground leading-snug px-2">
            &ldquo;{insight}&rdquo;
          </blockquote>

          {/* Centered entering workspace text */}
          <div className="pt-2 flex items-center justify-center text-xs font-mono text-muted-foreground">
            <span>Entering workspace...</span>
          </div>
        </div>
      </div>
    </div>
  );
}
