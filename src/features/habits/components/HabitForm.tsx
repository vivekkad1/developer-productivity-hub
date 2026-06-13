"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createHabit } from "@/actions/habits";

export function HabitForm() {
  const [title, setTitle] = useState("");
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    
    startTransition(async () => {
      try {
        await createHabit(title);
        setTitle("");
        toast.success("Habit created!");
      } catch {
        toast.error("Failed to create habit");
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Habit</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Habit Name</label>
            <Input 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              placeholder="e.g., Read Documentation" 
            />
          </div>
          <Button type="submit" className="w-full" disabled={isPending || !title}>
            {isPending ? "Adding..." : "Add Habit"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
