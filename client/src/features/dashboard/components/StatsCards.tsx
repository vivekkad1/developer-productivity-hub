"use client";

import { CheckSquare, Target, Code2, Zap } from "@/components/ui/google-icon";

interface StatsCardsProps {
  completedTasksCount: number;
  remainingTasksCount: number;
  activeGoalsCount: number;
  problemsSolved: number;
  productivityScore: number;
}

export function StatsCards({
  completedTasksCount,
  remainingTasksCount,
  activeGoalsCount,
  problemsSolved,
  productivityScore,
}: StatsCardsProps) {
  const totalTasks = completedTasksCount + remainingTasksCount;
  const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (productivityScore / 100) * circumference;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* 1. Productivity Score */}
      <div className="rounded-xl border border-zinc-800/80 bg-zinc-950 p-4 transition-all hover:border-zinc-700">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span className="font-medium">Productivity</span>
          <Zap className="h-3.5 w-3.5 text-zinc-500" />
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div>
            <div className="text-3xl font-bold tracking-tight text-white flex items-baseline gap-0.5">
              <span>{productivityScore}</span>
              <span className="text-sm font-normal text-zinc-500">%</span>
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              Daily completion score
            </p>
          </div>

          <div className="relative flex items-center justify-center">
            <svg className="w-14 h-14 transform -rotate-90">
              <circle
                cx="28"
                cy="28"
                r={radius}
                className="text-zinc-800"
                strokeWidth="4"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="28"
                cy="28"
                r={radius}
                className="text-white transition-all duration-500 ease-out"
                strokeWidth="4"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
              />
            </svg>
            <span className="absolute text-[11px] font-semibold text-white">
              {productivityScore}%
            </span>
          </div>
        </div>
      </div>

      {/* 2. Tasks */}
      <div className="rounded-xl border border-zinc-800/80 bg-zinc-950 p-4 transition-all hover:border-zinc-700">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span className="font-medium">Tasks</span>
          <CheckSquare className="h-3.5 w-3.5 text-zinc-500" />
        </div>

        <div className="mt-3">
          <div className="text-3xl font-bold tracking-tight text-white flex items-baseline gap-1.5">
            <span>{completedTasksCount}</span>
            <span className="text-sm font-normal text-zinc-500">
              / {totalTasks} done
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            {remainingTasksCount === 0 && totalTasks === 0
              ? "No pending tasks"
              : `${remainingTasksCount} pending tasks`}
          </p>
        </div>

        <div className="mt-3 h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/60">
          <div
            className="h-full bg-white rounded-full transition-all duration-500"
            style={{ width: `${taskCompletionRate}%` }}
          />
        </div>
      </div>

      {/* 3. Goals */}
      <div className="rounded-xl border border-zinc-800/80 bg-zinc-950 p-4 transition-all hover:border-zinc-700">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span className="font-medium">Goals</span>
          <Target className="h-3.5 w-3.5 text-zinc-500" />
        </div>

        <div className="mt-3">
          <div className="text-3xl font-bold tracking-tight text-white">
            {activeGoalsCount}
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            {activeGoalsCount === 0 ? "No active goals set" : "Active milestones in progress"}
          </p>
        </div>

        <div className="mt-3 pt-2 border-t border-zinc-900 text-xs text-zinc-500">
          <span>Weekly & Monthly</span>
        </div>
      </div>

      {/* 4. LeetCode */}
      <div className="rounded-xl border border-zinc-800/80 bg-zinc-950 p-4 transition-all hover:border-zinc-700">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span className="font-medium">LeetCode</span>
          <Code2 className="h-3.5 w-3.5 text-zinc-500" />
        </div>

        <div className="mt-3">
          <div className="text-3xl font-bold tracking-tight text-white">
            {problemsSolved}
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            {problemsSolved === 0 ? "Connect account to sync" : "Problems solved"}
          </p>
        </div>

        <div className="mt-3 pt-2 border-t border-zinc-900 text-xs text-zinc-500">
          <span>Algorithm Practice</span>
        </div>
      </div>
    </div>
  );
}

