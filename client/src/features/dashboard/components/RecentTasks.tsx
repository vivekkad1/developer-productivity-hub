"use client";

import { CheckCircle2, Circle, ArrowRight, ListTodo, Plus } from "@/components/ui/google-icon";
import Link from "next/link";
import { Task } from "../../../api/client";
import { cn } from "@/lib/utils";

interface RecentTasksProps {
  tasks: Task[];
}

export function RecentTasks({ tasks = [] }: RecentTasksProps) {
  const recentTasks = tasks.slice(0, 5);

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "High":
        return <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-zinc-800 text-white border border-zinc-700">High</span>;
      case "Medium":
        return <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-zinc-900 text-zinc-300 border border-zinc-800">Med</span>;
      default:
        return <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-zinc-950 text-zinc-400 border border-zinc-800">Low</span>;
    }
  };

  return (
    <div className="col-span-1 lg:col-span-1 rounded-xl p-5 border border-zinc-800 bg-zinc-950 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-zinc-850">
          <span className="text-xs font-semibold text-zinc-300">
            Recent Tasks
          </span>
          <span className="text-xs text-zinc-500">
            {recentTasks.length} total
          </span>
        </div>

        <div className="mt-3">
          <h4 className="font-heading font-bold text-base text-white">
            Daily Tasks
          </h4>
          <p className="text-xs text-zinc-400 mt-0.5">
            Quick check on your pending items.
          </p>
        </div>

        <div className="mt-4">
          {recentTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center border border-dashed border-zinc-800 rounded-lg p-4">
              <ListTodo className="h-7 w-7 text-zinc-500 mb-2" />
              <p className="text-xs text-zinc-400 mb-3">No tasks yet.</p>
              <Link
                href="/tasks"
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md bg-white text-black hover:bg-zinc-200 transition-all shadow-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Task</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recentTasks.map((task) => (
                <div
                  key={task._id}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-zinc-800/70 bg-zinc-900/40 hover:border-zinc-700 transition-all text-xs group"
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    {task.isCompleted ? (
                      <CheckCircle2 className="h-4 w-4 text-white shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 text-zinc-500 shrink-0 group-hover:text-zinc-300 transition-colors" />
                    )}
                    <span
                      className={cn(
                        "truncate font-medium transition-all",
                        task.isCompleted
                          ? "line-through text-zinc-500 text-[11px]"
                          : "text-zinc-200"
                      )}
                    >
                      {task.title}
                    </span>
                  </div>
                  <div className="shrink-0 flex items-center gap-1.5">
                    {getPriorityBadge(task.priority)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="pt-3 mt-4 border-t border-zinc-900">
        <Link
          href="/tasks"
          className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors group"
        >
          <span>View all tasks</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}

