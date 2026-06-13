import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, CheckSquare, Target, Code2 } from "lucide-react";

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
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Productivity Score</CardTitle>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{productivityScore}%</div>
          <p className="text-xs text-muted-foreground">Based on task and habit completion</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Tasks Completed</CardTitle>
          <CheckSquare className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{completedTasksCount}</div>
          <p className="text-xs text-muted-foreground">{remainingTasksCount} tasks remaining</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Goals</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{activeGoalsCount}</div>
          <p className="text-xs text-muted-foreground">Goals currently tracked</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Problems Solved</CardTitle>
          <Code2 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{problemsSolved}</div>
          <p className="text-xs text-muted-foreground">Solved LeetCode challenges</p>
        </CardContent>
      </Card>
    </div>
  );
}
