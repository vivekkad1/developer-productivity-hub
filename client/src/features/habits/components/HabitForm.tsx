"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { habitsApi, Habit } from "../../../api/client";
import { Activity, Plus } from "@/components/ui/google-icon";

interface HabitFormProps {
  onHabitCreated: (newHabit: Habit) => void;
}

const PRESET_ROUTINES = [
  "Solve 1 Algorithm Problem",
  "Code Review 1 PR",
  "Read 15min Tech Docs",
  "Ship 1 Commit to Main",
];

export function HabitForm({ onHabitCreated }: HabitFormProps) {
  const [title, setTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    try {
      const created = await habitsApi.createHabit(title.trim());
      setTitle("");
      toast.success("Habit routine established");
      onHabitCreated(created);
    } catch {
      toast.error("Failed to create habit");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="rounded-xl border border-border bg-card overflow-hidden">
      <CardHeader className="pb-3 pt-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-foreground" />
          <CardTitle className="text-sm font-semibold tracking-tight text-foreground">
            Add New Habit
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Habit Name
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Read tech docs for 15 mins..."
              required
            />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-muted-foreground">
              Suggestions
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_ROUTINES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTitle(preset)}
                  className="text-xs px-2.5 py-1 rounded-md border border-border bg-secondary/50 hover:border-foreground/30 hover:text-foreground text-muted-foreground transition-all cursor-pointer"
                >
                  +{preset}
                </button>
              ))}
            </div>
          </div>

          <Button
            type="submit"
            className="w-full mt-2 text-xs font-semibold"
            disabled={submitting || !title.trim()}
          >
            <Plus className="h-4 w-4 mr-1.5" />
            {submitting ? "Adding..." : "Add Habit"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

