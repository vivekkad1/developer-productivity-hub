"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { learningApi, LearningGoal } from "../../../api/client";
import { BookOpen, Plus, Calendar } from "@/components/ui/google-icon";

interface LearningFormProps {
  onLearningCreated: (newGoal: LearningGoal) => void;
}

export function LearningForm({ onLearningCreated }: LearningFormProps) {
  const [title, setTitle] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !targetDate) return;

    setSubmitting(true);
    try {
      const created = await learningApi.createGoal({
        title: title.trim(),
        targetDate,
      });
      setTitle("");
      setTargetDate("");
      toast.success("Topic added successfully");
      onLearningCreated(created);
    } catch {
      toast.error("Failed to create learning goal");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="rounded-xl border border-border bg-card overflow-hidden">
      <CardHeader className="pb-3 pt-4 border-b border-border">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-foreground" />
          <CardTitle className="text-sm font-semibold tracking-tight text-foreground">
            Add Learning Topic
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Topic, Book, or Skill
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Distributed Systems & Kafka"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" /> Target Completion Date
            </label>
            <Input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              required
              className="[color-scheme:light] dark:[color-scheme:dark]"
            />
          </div>

          <Button
            type="submit"
            className="w-full mt-2 text-xs font-semibold"
            disabled={submitting || !title.trim() || !targetDate}
          >
            <Plus className="h-4 w-4 mr-1.5" />
            {submitting ? "Adding..." : "Add Topic"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

