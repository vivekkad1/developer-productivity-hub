"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createGoal } from "@/actions/goals";

export function GoalForm() {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("Weekly");
  const [targetDate, setTargetDate] = useState("");
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !targetDate) return;
    
    startTransition(async () => {
      try {
        await createGoal({ title, type, targetDate });
        setTitle("");
        setTargetDate("");
        toast.success("Goal created!");
      } catch {
        toast.error("Failed to create goal");
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Set New Goal</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Goal Name</label>
            <Input 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              placeholder="e.g., Publish 2 Blog Posts" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Type</label>
            <select 
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
            </select>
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
