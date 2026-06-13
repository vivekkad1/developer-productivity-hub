"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { toggleTaskComplete, deleteTask } from "@/actions/tasks";
import { useTransition } from "react";
import { toast } from "sonner";

interface Task {
  _id: string;
  title: string;
  priority: string;
  category: string;
  isCompleted: boolean;
}

export function TaskList({ initialTasks }: { initialTasks: Task[] }) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = (id: string, isCompleted: boolean) => {
    startTransition(async () => {
      await toggleTaskComplete(id, !isCompleted);
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteTask(id);
      toast.success("Task deleted");
    });
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Your Tasks</CardTitle>
      </CardHeader>
      <CardContent>
        {initialTasks.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No tasks found. Add one to get started!
          </div>
        ) : (
          <div className="space-y-4">
            {initialTasks.map((task) => (
              <div key={task._id} className="flex items-center justify-between p-4 rounded-lg border bg-card text-card-foreground shadow-sm">
                <div className="flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    className="h-5 w-5 accent-primary"
                    checked={task.isCompleted}
                    onChange={() => handleToggle(task._id, task.isCompleted)}
                    disabled={isPending}
                  />
                  <div>
                    <p className={`font-medium ${task.isCompleted ? "line-through text-muted-foreground" : ""}`}>
                      {task.title}
                    </p>
                    <div className="flex gap-2 mt-1">
                      <Badge variant={task.priority === "High" ? "destructive" : task.priority === "Medium" ? "default" : "secondary"}>
                        {task.priority}
                      </Badge>
                      <Badge variant="outline">{task.category}</Badge>
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(task._id)} disabled={isPending}>
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
