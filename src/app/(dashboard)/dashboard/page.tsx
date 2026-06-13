import { StatsCards } from "@/features/dashboard/components/StatsCards";
import { ProductivityChart } from "@/features/dashboard/components/ProductivityChart";
import { RecentTasks } from "@/features/dashboard/components/RecentTasks";
import { getTasks } from "@/actions/tasks";
import { getHabits } from "@/actions/habits";
import { getGoals } from "@/actions/goals";
import { getUserProfile } from "@/actions/user";
import { getLeetCodeStats } from "@/actions/leetcode";

export default async function DashboardPage() {
  // Fetch user data from DB
  const [tasks, habits, goals, userProfile] = await Promise.all([
    getTasks(),
    getHabits(),
    getGoals(),
    getUserProfile(),
  ]);

  // Fetch LeetCode stats if linked
  let problemsSolved = 0;
  if (userProfile?.leetcodeUsername) {
    const leetcodeStats = await getLeetCodeStats(userProfile.leetcodeUsername);
    problemsSolved = leetcodeStats?.totalSolved || 0;
  }

  // Calculate Tasks stats
  const totalTasks = tasks.length;
  const completedTasksCount = tasks.filter((t: any) => t.isCompleted).length;
  const remainingTasksCount = totalTasks - completedTasksCount;

  // Calculate Goals stats
  const activeGoalsCount = goals.filter((g: any) => !g.isCompleted).length;

  // Calculate Productivity Score
  const totalHabits = habits.length;

  // Habits completed today
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);
  const completedHabitsToday = habits.filter((habit: any) =>
    habit.completions.some((compDate: string | Date) => {
      const d = new Date(compDate);
      return d >= todayStart && d <= todayEnd;
    })
  ).length;

  let productivityScore = 0;
  if (totalTasks + totalHabits > 0) {
    const taskWeight = totalTasks > 0 ? (completedTasksCount / totalTasks) * 50 : 0;
    const habitWeight = totalHabits > 0 ? (completedHabitsToday / totalHabits) * 50 : 0;
    
    if (totalTasks === 0) {
      productivityScore = Math.round((completedHabitsToday / totalHabits) * 100);
    } else if (totalHabits === 0) {
      productivityScore = Math.round((completedTasksCount / totalTasks) * 100);
    } else {
      productivityScore = Math.round(taskWeight + habitWeight);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here&apos;s an overview of your productivity.
        </p>
      </div>
      
      <StatsCards 
        completedTasksCount={completedTasksCount}
        remainingTasksCount={remainingTasksCount}
        activeGoalsCount={activeGoalsCount}
        problemsSolved={problemsSolved}
        productivityScore={productivityScore}
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <ProductivityChart tasks={tasks} habits={habits} />
        <RecentTasks tasks={tasks} />
      </div>
    </div>
  );
}
