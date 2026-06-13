"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Flame } from "lucide-react";
import { toggleHabitCompletion } from "@/actions/habits";
import { useTransition } from "react";

interface Habit {
  _id: string;
  title: string;
  streak: number;
  completions: string[];
}

export function HabitList({ initialHabits }: { initialHabits: Habit[] }) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = (id: string) => {
    startTransition(async () => {
      await toggleHabitCompletion(id);
    });
  };

  const isCompletedToday = (completions: string[]) => {
    const today = new Date().setHours(0, 0, 0, 0);
    return completions.some((d) => new Date(d).setHours(0, 0, 0, 0) === today);
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Your Habits</CardTitle>
      </CardHeader>
      <CardContent>
        {initialHabits.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No habits yet. Start building one!
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {initialHabits.map((habit) => {
              const completed = isCompletedToday(habit.completions);
              return (
                <div key={habit._id} className="flex flex-col p-4 rounded-lg border bg-card text-card-foreground shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-semibold">{habit.title}</h3>
                    <div className="flex items-center text-orange-500 font-bold bg-orange-100 dark:bg-orange-950/50 px-2 py-1 rounded-md">
                      <Flame className="w-4 h-4 mr-1" />
                      {habit.streak}
                    </div>
                  </div>
                  <Button 
                    variant={completed ? "secondary" : "default"} 
                    className="w-full mt-auto"
                    onClick={() => handleToggle(habit._id)}
                    disabled={isPending}
                  >
                    {completed ? "Completed Today" : "Mark Complete"}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
