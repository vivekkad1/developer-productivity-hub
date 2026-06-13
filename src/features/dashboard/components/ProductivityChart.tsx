"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface ProductivityChartProps {
  tasks: any[];
  habits: any[];
}

export function ProductivityChart({ tasks = [], habits = [] }: ProductivityChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Generate the last 7 days of dates
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d;
  });

  const chartData = last7Days.map((date) => {
    const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // Habit completions on this day
    const completedHabitsCount = habits.filter((habit: any) =>
      habit.completions.some((compDate: string | Date) => {
        const d = new Date(compDate);
        return d >= startOfDay && d <= endOfDay;
      })
    ).length;

    // Tasks completed on this day
    const completedTasksCount = tasks.filter((task: any) =>
      task.isCompleted &&
      task.updatedAt &&
      new Date(task.updatedAt) >= startOfDay &&
      new Date(task.updatedAt) <= endOfDay
    ).length;

    // Dynamically calculate score: each habit completion = 20%, each completed task = 25%, capped at 100%
    const score = Math.min(100, (completedHabitsCount * 20) + (completedTasksCount * 25));

    return {
      name: dayName,
      score: score,
    };
  });

  return (
    <Card className="col-span-1 md:col-span-2 lg:col-span-3">
      <CardHeader>
        <CardTitle>Productivity Trend</CardTitle>
        <CardDescription>Your productivity score over the last 7 days.</CardDescription>
      </CardHeader>
      <CardContent className="relative w-full h-[300px]">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
              <Tooltip
                contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
              />
              <Area type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorScore)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : null}
      </CardContent>
    </Card>
  );
}
