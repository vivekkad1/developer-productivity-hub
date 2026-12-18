"use client";

import { useState } from "react";
import { CheckCircle2, Circle, Plus, ArrowUpRight, CheckSquare } from "@/components/ui/google-icon";
import { Task, tasksApi } from "@/api/client";
import { toast } from "sonner";
import Link from "next/link";

interface TodayFocusQueueProps {
  tasks: Task[];
  onTasksUpdated: (updatedTasks: Task[]) => void;
}

export function TodayFocusQueue({ tasks, onTasksUpdated }: TodayFocusQueueProps) {
  const [filter, setFilter] = useState<"active" | "completed" | "all">("active");
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<"High" | "Medium" | "Low">("Medium");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeTasks = tasks.filter((t) => !t.isCompleted);
  const completedTasks = tasks.filter((t) => t.isCompleted);

  const displayedTasks =
    filter === "active"
      ? activeTasks
      : filter === "completed"
      ? completedTasks
      : tasks;

  const handleToggleTask = async (task: Task) => {
    const updatedStatus = !task.isCompleted;
    // Optimistic update
    const updated = tasks.map((t) =>
      t._id === task._id ? { ...t, isCompleted: updatedStatus, updatedAt: new Date().toISOString() } : t
    );
    onTasksUpdated(updated);

    try {
      await tasksApi.updateTask(task._id, { isCompleted: updatedStatus });
      toast.success(updatedStatus ? "Task marked completed!" : "Task moved to active queue");
    } catch {
      toast.error("Failed to update task");
      // revert on error
      onTasksUpdated(tasks);
    }
  };

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const created = await tasksApi.createTask({
        title: newTitle.trim(),
        priority: newPriority,
        category: "Coding",
      });

      onTasksUpdated([created, ...tasks]);
      setNewTitle("");
      toast.success("Task added to queue");
    } catch {
      toast.error("Failed to add task");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPriorityBadge = (p: string) => {
    if (p === "High") return "text-foreground bg-primary/10 border-primary/20";
    if (p === "Medium") return "text-muted-foreground bg-secondary border-border";
    return "text-muted-foreground bg-muted/50 border-border";
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xl transition-all hover:border-foreground/20">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary border border-border text-foreground">
            <CheckSquare className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-foreground tracking-wide uppercase">
              Today&apos;s Focus Queue
            </h3>
            <p className="text-[11px] text-muted-foreground">
              {activeTasks.length} pending • {completedTasks.length} completed
            </p>
          </div>
        </div>

        {/* View all tasks link */}
        <Link
          href="/tasks"
          className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <span>All Tasks</span>
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Inline Quick-Add Bar */}
      <form onSubmit={handleQuickAdd} className="mt-4 flex items-center gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add task and press Enter... (e.g. Refactor API routes)"
            className="w-full bg-background border border-input rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-all"
          />
        </div>

        {/* Priority select pill */}
        <select
          value={newPriority}
          onChange={(e) => setNewPriority(e.target.value as "High" | "Medium" | "Low")}
          className="bg-secondary border border-border rounded-xl px-2.5 py-2 text-[11px] font-medium text-foreground focus:outline-none cursor-pointer"
        >
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <button
          type="submit"
          disabled={!newTitle.trim() || isSubmitting}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Add</span>
        </button>
      </form>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mt-4 mb-2">
        <button
          onClick={() => setFilter("active")}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
            filter === "active"
              ? "bg-accent text-accent-foreground font-semibold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Active ({activeTasks.length})
        </button>
        <button
          onClick={() => setFilter("completed")}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
            filter === "completed"
              ? "bg-accent text-accent-foreground font-semibold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Completed ({completedTasks.length})
        </button>
        <button
          onClick={() => setFilter("all")}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
            filter === "all"
              ? "bg-accent text-accent-foreground font-semibold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          All ({tasks.length})
        </button>
      </div>

      {/* Task List */}
      <div className="mt-2 space-y-1.5 max-h-72 overflow-y-auto pr-1">
        {displayedTasks.length === 0 ? (
          <div className="py-8 text-center rounded-xl border border-dashed border-border bg-secondary/20">
            <CheckCircle2 className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
            <p className="text-xs text-muted-foreground font-medium">
              {filter === "completed"
                ? "No completed tasks yet."
                : "Your queue is clear. Enter a task above to start your flow."}
            </p>
          </div>
        ) : (
          displayedTasks.map((task) => (
            <div
              key={task._id}
              onClick={() => handleToggleTask(task)}
              className="group flex items-center justify-between p-2.5 rounded-xl border border-border bg-secondary/30 hover:bg-secondary/70 hover:border-foreground/20 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  className="text-muted-foreground group-hover:text-foreground transition-colors shrink-0"
                >
                  {task.isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-primary fill-primary/20" />
                  ) : (
                    <Circle className="h-4 w-4" />
                  )}
                </button>
                <span
                  className={`text-xs truncate transition-all ${
                    task.isCompleted
                      ? "line-through text-muted-foreground"
                      : "text-foreground"
                  }`}
                >
                  {task.title}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0 ml-2">
                <span
                  className={`text-[9px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider ${getPriorityBadge(
                    task.priority
                  )}`}
                >
                  {task.priority}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
