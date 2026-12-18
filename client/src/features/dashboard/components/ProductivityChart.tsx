"use client";

import { useState, useEffect } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import { Task, Habit } from "../../../api/client";
import { TrendingUp } from "@/components/ui/google-icon";

interface ProductivityChartProps {
  tasks: Task[];
  habits: Habit[];
}

export function ProductivityChart({ tasks = [], habits = [] }: ProductivityChartProps) {
  const [mounted, setMounted] = useState(false);
  const [range, setRange] = useState<7 | 14>(7);

  useEffect(() => {
    setMounted(true);
  }, []);

  const daysList = Array.from({ length: range }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (range - 1 - i));
    return d;
  });

  const chartData = daysList.map((date) => {
    const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
    const fullDate = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const completedHabitsCount = habits.filter((habit) =>
      habit.completions?.some((compDate) => {
        const d = new Date(compDate);
        return d >= startOfDay && d <= endOfDay;
      })
    ).length;

    const completedTasksCount = tasks.filter(
      (task) =>
        task.isCompleted &&
        task.updatedAt &&
        new Date(task.updatedAt) >= startOfDay &&
        new Date(task.updatedAt) <= endOfDay
    ).length;

    const score = Math.min(100, completedHabitsCount * 25 + completedTasksCount * 25);

    return {
      name: dayName,
      fullDate,
      score,
      habits: completedHabitsCount,
      tasks: completedTasksCount,
    };
  });

  const totalScore = chartData.reduce((acc, curr) => acc + curr.score, 0);
  const avgScore = chartData.length > 0 ? Math.round(totalScore / chartData.length) : 0;

  // Stark Monochrome Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="rounded-lg border border-zinc-700 bg-black p-3 shadow-2xl font-mono text-xs text-white">
          <div className="flex items-center justify-between gap-4 border-b border-zinc-800 pb-1.5 mb-2">
            <span className="text-zinc-400">{data.fullDate} ({label})</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-200 font-semibold border border-zinc-700">
              LOG
            </span>
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-4">
              <span className="text-zinc-400">Score:</span>
              <span className="font-bold text-white text-sm">{data.score}%</span>
            </div>
            <div className="flex items-center justify-between gap-4 text-[11px] text-zinc-400">
              <span>Tasks:</span>
              <span className="text-white font-medium">{data.tasks}</span>
            </div>
            <div className="flex items-center justify-between gap-4 text-[11px] text-zinc-400">
              <span>Habits:</span>
              <span className="text-white font-medium">{data.habits}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="col-span-1 lg:col-span-3 rounded-xl p-5 border border-zinc-800 bg-zinc-950">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-300">
              Activity Overview
            </span>
            <div className="flex items-center gap-1 text-[11px] text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
              <TrendingUp className="h-3 w-3 text-white" />
              <span>Avg {avgScore}%</span>
            </div>
          </div>
          <h3 className="font-heading font-bold text-base text-white mt-1 tracking-tight">
            Productivity Trend
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Daily completion score based on completed tasks and habits.
          </p>
        </div>

        {/* Range Selector */}
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs self-start sm:self-auto">
          <button
            onClick={() => setRange(7)}
            className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
              range === 7
                ? "bg-white text-black font-semibold shadow-xs"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            7 Days
          </button>
          <button
            onClick={() => setRange(14)}
            className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
              range === 14
                ? "bg-white text-black font-semibold shadow-xs"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            14 Days
          </button>
        </div>
      </div>

      <div className="h-[250px] w-full">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="monoGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.25} />
                  <stop offset="60%" stopColor="#FFFFFF" stopOpacity={0.05} />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255, 255, 255, 0.05)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                fontFamily="JetBrains Mono"
              />
              <YAxis
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}%`}
                fontFamily="JetBrains Mono"
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#FFFFFF"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#monoGradient)"
                activeDot={{
                  r: 5,
                  fill: "#FFFFFF",
                  stroke: "#000000",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : null}
      </div>
    </div>
  );
}
