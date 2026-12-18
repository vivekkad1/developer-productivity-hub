"use client";

import Link from "next/link";
import { Flame, CheckCircle2, Zap, ArrowRight, User } from "@/components/ui/google-icon";
import { Button } from "@/components/ui/button";

interface MiniProgressBannerProps {
  streak: number;
  completedTasks: number;
  totalTasks: number;
  momentumScore: number;
  userName?: string;
}

export function MiniProgressBanner({
  streak,
  completedTasks,
  totalTasks,
  momentumScore,
  userName = "Developer",
}: MiniProgressBannerProps) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-card p-4 shadow-sm text-card-foreground">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Glanceable progress pills */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-muted-foreground">
              {userName} • Activity Overview
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Streak Pill */}
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/60 px-2.5 py-1 text-xs font-mono font-medium">
              <Flame className="h-3.5 w-3.5 text-foreground" />
              <span>Streak: <strong className="text-foreground">{streak}d</strong></span>
            </div>

            {/* Today Tasks Pill */}
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/60 px-2.5 py-1 text-xs font-mono font-medium">
              <CheckCircle2 className="h-3.5 w-3.5 text-foreground" />
              <span>Today: <strong className="text-foreground">{completedTasks}/{totalTasks}</strong> tasks</span>
            </div>

            {/* Momentum Pill */}
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/60 px-2.5 py-1 text-xs font-mono font-medium">
              <Zap className="h-3.5 w-3.5 text-foreground" />
              <span>Momentum: <strong className="text-foreground">{momentumScore}%</strong></span>
            </div>
          </div>
        </div>

        {/* Right: Direct shortcut to full profile analytics */}
        <div className="flex-shrink-0">
          <Link href="/profile">
            <Button
              variant="outline"
              size="sm"
              className="text-xs font-mono gap-1.5 border-border hover:bg-foreground hover:text-background transition-all group"
            >
              <User className="h-3.5 w-3.5" />
              <span>View Complete Progress in Profile</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
