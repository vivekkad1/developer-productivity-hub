"use client";

import { useEffect, useState } from "react";
import { tasksApi, Task } from "@/api/client";
import { TaskList } from "@/features/tasks/components/TaskList";
import { TaskForm } from "@/features/tasks/components/TaskForm";
import { CheckSquare, Loader2 } from "@/components/ui/google-icon";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTasks() {
      try {
        const data = await tasksApi.getTasks();
        setTasks(data || []);
      } catch (err) {
        console.error("Failed to load tasks:", err);
      } finally {
        setLoading(false);
      }
    }
    loadTasks();
  }, []);

  const handleTaskCreated = (newTask: Task) => {
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleTaskUpdated = (updated: Task) => {
    setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
  };

  const handleTaskDeleted = (id: string) => {
    setTasks((prev) => prev.filter((t) => t._id !== id));
  };

  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const completionRate = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Elevated Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono border border-border bg-secondary text-muted-foreground">
              <CheckSquare className="h-3 w-3 text-emerald-500" />
              WORKSPACE // SPRINT & TASKS
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold tracking-tight text-foreground">
            Daily Tasks & Backlog
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Prioritize your daily sprint items, triage backlog, and track execution.
          </p>
        </div>

        {/* Glanceable Metrics Chips */}
        {!loading && tasks.length > 0 && (
          <div className="flex items-center gap-2 sm:self-center">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card shadow-xs">
              <span className="text-[11px] font-mono text-muted-foreground">Resolved:</span>
              <span className="text-xs font-mono font-bold text-foreground">
                {completedCount}/{tasks.length}
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-semibold">
                {completionRate}%
              </span>
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-foreground" />
        </div>
      ) : (
        <div className="grid gap-6 grid-cols-1 lg:grid-cols-12 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-4">
            <TaskForm onTaskCreated={handleTaskCreated} />
          </div>
          <div className="lg:col-span-8 space-y-4">
            <TaskList
              tasks={tasks}
              onTaskUpdated={handleTaskUpdated}
              onTaskDeleted={handleTaskDeleted}
            />
          </div>
        </div>
      )}
    </div>
  );
}
