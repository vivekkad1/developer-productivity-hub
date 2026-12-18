"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { tasksApi, Task } from "../../../api/client";
import { Plus, CheckSquare, Code2, BookOpen, Briefcase, UserCheck } from "@/components/ui/google-icon";

interface TaskFormProps {
  onTaskCreated: (newTask: Task) => void;
}

const CATEGORIES = [
  { id: "Coding", label: "Coding", icon: Code2 },
  { id: "Learning", label: "Learning", icon: BookOpen },
  { id: "Work", label: "Work", icon: Briefcase },
  { id: "Personal", label: "Personal", icon: UserCheck },
] as const;

const PRIORITIES = [
  { id: "High", label: "High" },
  { id: "Medium", label: "Medium" },
  { id: "Low", label: "Low" },
] as const;

export function TaskForm({ onTaskCreated }: TaskFormProps) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<"High" | "Medium" | "Low">("Medium");
  const [category, setCategory] = useState<"Coding" | "Learning" | "Work" | "Personal">("Coding");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    try {
      const created = await tasksApi.createTask({
        title: title.trim(),
        priority,
        category,
      });
      setTitle("");
      toast.success("Task added successfully");
      onTaskCreated(created);
    } catch {
      toast.error("Failed to create task");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="rounded-xl border border-border bg-card overflow-hidden">
      <CardHeader className="pb-3 pt-4 border-b border-border">
        <div className="flex items-center gap-2">
          <CheckSquare className="h-4 w-4 text-foreground" />
          <CardTitle className="text-sm font-semibold tracking-tight text-foreground">
            Add New Task
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Task Description
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What do you need to do?"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Priority
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PRIORITIES.map((p) => {
                const isSelected = priority === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPriority(p.id)}
                    className={`py-1.5 px-2 rounded-md text-xs font-medium border transition-all text-center cursor-pointer ${
                      isSelected
                        ? "border-foreground bg-foreground text-background font-semibold shadow-xs"
                        : "border-border bg-secondary/50 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Category
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat.id;
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`flex items-center gap-2 py-1.5 px-2.5 rounded-md text-xs font-medium border transition-all cursor-pointer ${
                      isSelected
                        ? "border-foreground bg-secondary font-semibold text-foreground shadow-xs"
                        : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${isSelected ? "text-foreground" : "text-muted-foreground"}`} />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <Button
            type="submit"
            className="w-full mt-2 text-xs font-semibold"
            disabled={submitting || !title.trim()}
          >
            <Plus className="h-4 w-4 mr-1.5" />
            {submitting ? "Adding..." : "Add Task"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

