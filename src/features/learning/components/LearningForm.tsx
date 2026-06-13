"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createLearningGoal } from "@/actions/learning";

export function LearningForm() {
  const [title, setTitle] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !targetDate) return;
    
    startTransition(async () => {
      try {
        await createLearningGoal({ title, targetDate });
        setTitle("");
        setTargetDate("");
        toast.success("Learning goal created!");
      } catch {
        toast.error("Failed to create learning goal");
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>New Learning Goal</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Topic or Course</label>
            <Input 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              placeholder="e.g., Advanced React Patterns" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Target Date</label>
            <Input 
              type="date"
              value={targetDate} 
              onChange={(e) => setTargetDate(e.target.value)} 
            />
          </div>
          <Button type="submit" className="w-full" disabled={isPending || !title || !targetDate}>
            {isPending ? "Adding..." : "Add Goal"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
