"use client";

import { Card, CardContent } from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { Trash2, CheckCircle2, Circle, CheckCheck } from "@/components/ui/google-icon";
import { tasksApi, Task } from "../../../api/client";
import { toast } from "sonner";
import { useState } from "react";

interface TaskListProps {
  tasks: Task[];
  onTaskUpdated: (updated: Task) => void;
  onTaskDeleted: (id: string) => void;
}

export function TaskList({ tasks, onTaskUpdated, onTaskDeleted }: TaskListProps) {
  const [filter, setFilter] = useState<string>("all");

  const handleToggle = async (task: Task) => {
    try {
      const updated = await tasksApi.updateTask(task._id, {
        isCompleted: !task.isCompleted,
      });
      onTaskUpdated(updated);
      toast.success(task.isCompleted ? "Task moved to pending" : "Task resolved");
    } catch {
      toast.error("Failed to toggle task");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await tasksApi.deleteTask(id);
      onTaskDeleted(id);
      toast.success("Task deleted");
    } catch {
      toast.error("Failed to delete task");
    }
  };

  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const pendingCount = tasks.length - completedCount;
  const completionPercentage = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const filteredTasks = tasks.filter((t) => {
    if (filter === "completed") return t.isCompleted;
    if (filter === "pending") return !t.isCompleted;
    return true;
  });

  return (
    <Card className="h-full border border-border bg-card overflow-hidden">
      {/* Top Header */}
      <div className="p-4 sm:p-5 border-b border-border bg-secondary/30">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-3">
          <div>
            <h2 className="text-base font-bold tracking-tight text-foreground">
              Tasks
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {completedCount} of {tasks.length} tasks completed
            </p>
          </div>

          {/* Filter Controls */}
          <div className="flex items-center gap-1 bg-secondary p-0.5 rounded-lg border border-border text-xs">
            <button
              onClick={() => setFilter("all")}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                filter === "all"
                  ? "bg-foreground text-background font-semibold shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              All ({tasks.length})
            </button>
            <button
              onClick={() => setFilter("pending")}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                filter === "pending"
                  ? "bg-foreground text-background font-semibold shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Active ({pendingCount})
            </button>
            <button
              onClick={() => setFilter("completed")}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                filter === "completed"
                  ? "bg-foreground text-background font-semibold shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Completed ({completedCount})
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1 pt-1">
          <div className="flex justify-between items-center text-xs">
            <span className="text-muted-foreground">Progress</span>
            <span className="text-foreground font-semibold">{completionPercentage}%</span>
          </div>
          <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden border border-border">
            <div
              className="h-full bg-foreground rounded-full transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      </div>

      <CardContent className="p-4 sm:p-5">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-16 flex flex-col items-center justify-center gap-2">
            <div className="h-10 w-10 rounded-lg bg-secondary border border-border flex items-center justify-center text-muted-foreground">
              <CheckCheck className="h-5 w-5" />
            </div>
            <p className="text-xs text-muted-foreground">
              {filter === "all"
                ? "No tasks yet. Create your first task to start tracking your work."
                : `No ${filter} tasks found.`}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredTasks.map((task) => {
              return (
                <div
                  key={task._id}
                  className={`group flex items-center justify-between p-3 rounded-lg border transition-all ${
                    task.isCompleted
                      ? "border-border bg-secondary/30 opacity-60"
                      : "border-border bg-secondary/40 hover:border-foreground/30 hover:bg-secondary/70"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => handleToggle(task)}
                      className={`cursor-pointer transition-transform active:scale-90 focus:outline-none ${
                        task.isCompleted ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                      }`}
                      title={task.isCompleted ? "Mark active" : "Mark completed"}
                    >
                      {task.isCompleted ? (
                        <CheckCircle2 className="h-4.5 w-4.5 text-foreground" />
                      ) : (
                        <Circle className="h-4.5 w-4.5" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <p
                        className={`text-xs font-medium tracking-tight truncate ${
                          task.isCompleted
                            ? "line-through text-muted-foreground"
                            : "text-foreground transition-colors"
                        }`}
                      >
                        {task.title}
                      </p>

                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-foreground border border-border font-medium">
                          {task.priority}
                        </span>

                        <span className="text-[10px] text-muted-foreground bg-secondary/60 border border-border px-1.5 py-0.5 rounded">
                          {task.category}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(task._id)}
                    className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-secondary rounded transition-all opacity-70 group-hover:opacity-100"
                    title="Delete task"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

