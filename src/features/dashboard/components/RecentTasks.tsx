import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Circle } from "lucide-react";
import Link from "next/link";

interface RecentTasksProps {
  tasks: Array<{ _id: string; title: string; isCompleted: boolean }>;
}

export function RecentTasks({ tasks = [] }: RecentTasksProps) {
  const recentTasks = tasks.slice(0, 4);

  return (
    <Card className="col-span-1 lg:col-span-1">
      <CardHeader>
        <CardTitle>Recent Tasks</CardTitle>
        <CardDescription>Your daily task progress.</CardDescription>
      </CardHeader>
      <CardContent>
        {recentTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <p className="text-sm text-muted-foreground mb-4">No tasks found.</p>
            <Link 
              prefetch={true}
              href="/tasks"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Add your first task →
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentTasks.map((task) => (
              <div key={task._id} className="flex items-center space-x-3">
                {task.isCompleted ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                ) : (
                  <Circle className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                )}
                <span className={task.isCompleted ? "line-through text-muted-foreground" : "font-medium"}>
                  {task.title}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
