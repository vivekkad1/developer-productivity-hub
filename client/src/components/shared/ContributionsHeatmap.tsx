"use client";

import { useMemo, useState } from "react";
import { Flame, Calendar, Award, ExternalLink, Palette, Activity } from "@/components/ui/google-icon";
import { cn } from "@/lib/utils";

export interface ContributionDay {
  date: string; // YYYY-MM-DD
  count: number;
  level?: number; // 0..4
}

export interface ContributionsHeatmapProps {
  title: string;
  subtitle?: string;
  icon?: any;
  platform: "github" | "leetcode";
  username: string;
  contributions: ContributionDay[];
  total: number;
  streak?: number;
  maxStreak?: number;
  activeDays?: number;
  unitName?: string; // "contributions" | "submissions"
  colorTheme?: "brand" | "monochrome";
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

export function ContributionsHeatmap({
  title,
  subtitle,
  icon: Icon = Activity,
  platform,
  username,
  contributions = [],
  total = 0,
  streak = 0,
  maxStreak = 0,
  activeDays = 0,
  unitName = platform === "github" ? "contributions" : "submissions",
  colorTheme = "brand",
}: ContributionsHeatmapProps) {
  const [rangeFilter, setRangeFilter] = useState<"all" | "6m" | "3m">("all");
  const [themeMode, setThemeMode] = useState<"brand" | "monochrome">(colorTheme);
  const [hoveredDay, setHoveredDay] = useState<{
    date: string;
    count: number;
    formattedDate: string;
  } | null>(null);

  // Filter contributions by selected time range
  const filteredContributions = useMemo(() => {
    if (!contributions || contributions.length === 0) return [];

    let daysToTake = contributions.length;
    if (rangeFilter === "3m") daysToTake = 90;
    if (rangeFilter === "6m") daysToTake = 180;

    return contributions.slice(-daysToTake);
  }, [contributions, rangeFilter]);

  // Organize days into 7-day columns (weeks)
  const { weeks, monthHeaders } = useMemo(() => {
    if (filteredContributions.length === 0) return { weeks: [], monthHeaders: [] };

    const weeksList: (ContributionDay | null)[][] = [];
    const headers: { month: string; colIndex: number }[] = [];

    let currentWeek: (ContributionDay | null)[] = [];
    let lastMonth = -1;

    // Pad first week with nulls up to the first day's day-of-week
    const firstDate = new Date(filteredContributions[0].date);
    const firstDayOfWeek = firstDate.getDay(); // 0 is Sunday
    for (let i = 0; i < firstDayOfWeek; i++) {
      currentWeek.push(null);
    }

    filteredContributions.forEach((day) => {
      const d = new Date(day.date);
      const m = d.getMonth();

      if (m !== lastMonth) {
        headers.push({
          month: MONTH_NAMES[m],
          colIndex: weeksList.length,
        });
        lastMonth = m;
      }

      currentWeek.push(day);

      if (currentWeek.length === 7) {
        weeksList.push(currentWeek);
        currentWeek = [];
      }
    });

    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push(null);
      }
      weeksList.push(currentWeek);
    }

    return { weeks: weeksList, monthHeaders: headers };
  }, [filteredContributions]);

  // Color mapper based on platform and theme
  const getCellColor = (count: number, level = 0) => {
    if (count === 0) return "bg-muted/40 border-border/40 hover:border-foreground/40";

    const effectiveLevel = level || (count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4);

    if (themeMode === "monochrome") {
      switch (effectiveLevel) {
        case 1:
          return "bg-zinc-700/60 border-zinc-600/60 dark:bg-zinc-700 dark:border-zinc-600 text-zinc-300";
        case 2:
          return "bg-zinc-500 border-zinc-400 dark:bg-zinc-500 dark:border-zinc-400 text-zinc-100";
        case 3:
          return "bg-zinc-300 border-zinc-200 dark:bg-zinc-300 dark:border-zinc-200 text-black";
        case 4:
        default:
          return "bg-white border-white text-black shadow-xs shadow-white/20";
      }
    }

    // Brand accent colors: Emerald for GitHub, Amber for LeetCode
    if (platform === "github") {
      switch (effectiveLevel) {
        case 1:
          return "bg-emerald-950/70 border-emerald-900/80 dark:bg-emerald-950 dark:border-emerald-900";
        case 2:
          return "bg-emerald-800/80 border-emerald-700/80 dark:bg-emerald-800 dark:border-emerald-700";
        case 3:
          return "bg-emerald-600 border-emerald-500 dark:bg-emerald-600 dark:border-emerald-500";
        case 4:
        default:
          return "bg-emerald-400 border-emerald-300 dark:bg-emerald-400 text-emerald-950 shadow-xs shadow-emerald-500/20";
      }
    } else {
      // LeetCode amber theme
      switch (effectiveLevel) {
        case 1:
          return "bg-amber-950/70 border-amber-900/80 dark:bg-amber-950 dark:border-amber-900";
        case 2:
          return "bg-amber-800/80 border-amber-700/80 dark:bg-amber-800 dark:border-amber-700";
        case 3:
          return "bg-amber-600 border-amber-500 dark:bg-amber-600 dark:border-amber-500";
        case 4:
        default:
          return "bg-amber-400 border-amber-300 dark:bg-amber-400 text-amber-950 shadow-xs shadow-amber-500/20";
      }
    }
  };

  const profileUrl =
    platform === "github"
      ? `https://github.com/${username}`
      : `https://leetcode.com/${username}`;

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xl space-y-5 transition-all">
      {/* 1. Header with Stats & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary border border-border text-foreground shadow-xs">
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold tracking-tight text-foreground font-mono">
                {title}
              </h3>
              <span className="telemetry-tag">
                @{username}
              </span>
            </div>
            {subtitle ? (
              <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
            ) : null}
          </div>
        </div>

        {/* Filter controls */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          <div className="flex items-center bg-secondary/80 border border-border rounded-lg p-0.5 text-[10px] font-mono">
            <button
              onClick={() => setRangeFilter("all")}
              className={cn(
                "px-2.5 py-1 rounded-md transition-colors cursor-pointer",
                rangeFilter === "all"
                  ? "bg-background text-foreground font-bold shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              12M
            </button>
            <button
              onClick={() => setRangeFilter("6m")}
              className={cn(
                "px-2.5 py-1 rounded-md transition-colors cursor-pointer",
                rangeFilter === "6m"
                  ? "bg-background text-foreground font-bold shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              6M
            </button>
            <button
              onClick={() => setRangeFilter("3m")}
              className={cn(
                "px-2.5 py-1 rounded-md transition-colors cursor-pointer",
                rangeFilter === "3m"
                  ? "bg-background text-foreground font-bold shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              3M
            </button>
          </div>

          <button
            onClick={() => setThemeMode(themeMode === "brand" ? "monochrome" : "brand")}
            title="Toggle Brand / Classic palette"
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-secondary/80 text-[10px] font-mono text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <Palette className="h-3 w-3" />
            <span className="capitalize">{themeMode === "brand" ? "Brand" : "Classic"}</span>
          </button>

          <a
            href={profileUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-secondary/80 text-[10px] font-mono text-muted-foreground hover:text-foreground transition-colors"
          >
            <span>Profile</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* 2. Glanceable Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-3 rounded-xl border border-border bg-secondary/30 flex flex-col justify-between">
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider flex items-center gap-1">
            <Activity className="h-3 w-3 text-muted-foreground" />
            Total {unitName}
          </span>
          <p className="text-xl font-bold font-mono text-foreground mt-1">
            {total.toLocaleString()}
          </p>
        </div>

        <div className="p-3 rounded-xl border border-border bg-secondary/30 flex flex-col justify-between">
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider flex items-center gap-1">
            <Flame className="h-3 w-3 text-amber-500" />
            Current Streak
          </span>
          <p className="text-xl font-bold font-mono text-foreground mt-1">
            {streak} <span className="text-xs font-normal text-muted-foreground">days</span>
          </p>
        </div>

        <div className="p-3 rounded-xl border border-border bg-secondary/30 flex flex-col justify-between">
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider flex items-center gap-1">
            <Award className="h-3 w-3 text-foreground" />
            Longest Streak
          </span>
          <p className="text-xl font-bold font-mono text-foreground mt-1">
            {maxStreak} <span className="text-xs font-normal text-muted-foreground">days</span>
          </p>
        </div>

        <div className="p-3 rounded-xl border border-border bg-secondary/30 flex flex-col justify-between">
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider flex items-center gap-1">
            <Calendar className="h-3 w-3 text-muted-foreground" />
            Active Days
          </span>
          <p className="text-xl font-bold font-mono text-foreground mt-1">
            {activeDays} <span className="text-xs font-normal text-muted-foreground">days</span>
          </p>
        </div>
      </div>

      {/* 3. Heatmap Grid Matrix */}
      <div className="space-y-2">
        <div className="overflow-x-auto pb-2 scrollbar-thin">
          <div className="inline-block min-w-full">
            {/* Month labels row */}
            <div className="flex text-[10px] font-mono text-muted-foreground mb-1 pl-6">
              {weeks.map((_, colIdx) => {
                const header = monthHeaders.find((h) => h.colIndex === colIdx);
                return (
                  <div key={colIdx} className="w-3 shrink-0 mr-1 text-center">
                    {header ? <span>{header.month}</span> : null}
                  </div>
                );
              })}
            </div>

            {/* Matrix with Day of week labels */}
            <div className="flex">
              {/* Day Labels */}
              <div className="flex flex-col justify-between pr-2 text-[9px] font-mono text-muted-foreground select-none h-[88px]">
                {DAY_LABELS.map((dayLabel, idx) => (
                  <span key={idx} className="h-2.5 leading-2.5 text-center">
                    {dayLabel}
                  </span>
                ))}
              </div>

              {/* Grid Columns */}
              <div className="flex gap-1">
                {weeks.map((week, colIdx) => (
                  <div key={colIdx} className="flex flex-col gap-1 shrink-0">
                    {week.map((day, rowIdx) => {
                      if (!day) {
                        return (
                          <div
                            key={`empty-${rowIdx}`}
                            className="h-2.5 w-2.5 rounded-[2px] bg-transparent"
                          />
                        );
                      }

                      const cellColor = getCellColor(day.count, day.level);

                      return (
                        <div
                          key={day.date}
                          onMouseEnter={() => {
                            const dateObj = new Date(day.date);
                            const formatted = dateObj.toLocaleDateString(undefined, {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            });
                            setHoveredDay({
                              date: day.date,
                              count: day.count,
                              formattedDate: formatted,
                            });
                          }}
                          onMouseLeave={() => setHoveredDay(null)}
                          className={cn(
                            "h-2.5 w-2.5 rounded-[2px] border transition-all duration-150 cursor-pointer",
                            cellColor
                          )}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 4. Footer & Hover Tooltip Display */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-border/80 text-[11px] font-mono">
          <div className="text-muted-foreground min-h-5 flex items-center">
            {hoveredDay ? (
              <span className="text-foreground animate-in fade-in duration-100">
                <strong className="font-bold text-foreground">
                  {hoveredDay.count} {unitName}
                </strong>{" "}
                on {hoveredDay.formattedDate}
              </span>
            ) : (
              <span>Hover over any square to view daily {unitName}</span>
            )}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-1.5 text-muted-foreground text-[10px]">
            <span>Less</span>
            <div className={cn("h-2.5 w-2.5 rounded-[2px] border", getCellColor(0, 0))} />
            <div className={cn("h-2.5 w-2.5 rounded-[2px] border", getCellColor(1, 1))} />
            <div className={cn("h-2.5 w-2.5 rounded-[2px] border", getCellColor(3, 2))} />
            <div className={cn("h-2.5 w-2.5 rounded-[2px] border", getCellColor(7, 3))} />
            <div className={cn("h-2.5 w-2.5 rounded-[2px] border", getCellColor(12, 4))} />
            <span>More</span>
          </div>
        </div>
      </div>
    </div>
  );
}
