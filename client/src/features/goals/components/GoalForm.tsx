"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { goalsApi, Goal } from "../../../api/client";
import { Target, Plus, Calendar } from "@/components/ui/google-icon";

interface GoalFormProps {
  onGoalCreated: (newGoal: Goal) => void;
}

const GOAL_PRESETS = [
  "Deploy production project",
  "Solve 50 LeetCode problems",
  "Learn System Design",
  "Build TypeScript Portfolio",
];

export function GoalForm({ onGoalCreated }: GoalFormProps) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"Weekly" | "Monthly">("Weekly");
  const [targetDate, setTargetDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !targetDate) return;

    setSubmitting(true);
    try {
      const created = await goalsApi.createGoal({
        title: title.trim(),
        type,
        targetDate,
      });
      setTitle("");
      setTargetDate("");
      toast.success("Goal created successfully");
      onGoalCreated(created);
    } catch {
      toast.error("Failed to create goal");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="rounded-xl border border-border bg-card overflow-hidden">
      <CardHeader className="pb-3 pt-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-foreground" />
          <CardTitle className="text-sm font-semibold tracking-tight text-foreground">
            Add New Goal
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Goal Title
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Master React and TypeScript..."
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Timeline
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType("Weekly")}
                className={`py-1.5 px-3 rounded-md text-xs font-medium border transition-all text-center cursor-pointer ${
                  type === "Weekly"
                    ? "border-foreground bg-foreground text-background font-semibold shadow-xs"
                    : "border-border bg-secondary/50 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                Weekly Goal
              </button>
              <button
                type="button"
                onClick={() => setType("Monthly")}
                className={`py-1.5 px-3 rounded-md text-xs font-medium border transition-all text-center cursor-pointer ${
                  type === "Monthly"
                    ? "border-foreground bg-foreground text-background font-semibold shadow-xs"
                    : "border-border bg-secondary/50 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                Monthly Goal
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" /> Target Date
            </label>
            <Input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              required
              className="[color-scheme:light] dark:[color-scheme:dark]"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              Suggestions
            </span>
            <div className="flex flex-wrap gap-1.5">
              {GOAL_PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setTitle(p)}
                  className="text-xs px-2.5 py-1 rounded-md border border-border bg-secondary/50 hover:border-foreground/30 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  +{p}
                </button>
              ))}
            </div>
          </div>

          <Button
            type="submit"
            className="w-full mt-2 text-xs font-semibold"
            disabled={submitting || !title.trim() || !targetDate}
          >
            <Plus className="h-4 w-4 mr-1.5" />
            {submitting ? "Adding..." : "Add Goal"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

