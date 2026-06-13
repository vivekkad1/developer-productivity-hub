"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { updateLearningProgress } from "@/actions/learning";
import { useTransition } from "react";
import { format } from "date-fns";

interface LearningGoal {
  _id: string;
  title: string;
  progress: number;
  targetDate: string;
  status: string;
}

export function LearningList({ initialGoals }: { initialGoals: LearningGoal[] }) {
  const [isPending, startTransition] = useTransition();

  const handleUpdateProgress = (id: string, currentProgress: number, increment: number) => {
    let newProgress = currentProgress + increment;
    if (newProgress > 100) newProgress = 100;
    if (newProgress < 0) newProgress = 0;
    
    startTransition(async () => {
      await updateLearningProgress(id, newProgress);
    });
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Active Goals</CardTitle>
      </CardHeader>
      <CardContent>
        {initialGoals.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No learning goals yet. Time to learn something new!
          </div>
        ) : (
          <div className="space-y-6">
            {initialGoals.map((goal) => (
              <div key={goal._id} className="space-y-2 p-4 rounded-lg border bg-card shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{goal.title}</h3>
                    <p className="text-xs text-muted-foreground">Target: {format(new Date(goal.targetDate), "PP")}</p>
                  </div>
                  <Badge variant={goal.status === "Completed" ? "default" : "secondary"}>
                    {goal.status}
                  </Badge>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Progress value={goal.progress} className="h-2" />
                  </div>
                  <span className="text-sm font-medium w-12 text-right">{goal.progress}%</span>
                </div>
                
                <div className="flex justify-end gap-2 pt-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleUpdateProgress(goal._id, goal.progress, 10)}
                    disabled={isPending || goal.progress >= 100}
                  >
                    +10%
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleUpdateProgress(goal._id, goal.progress, 25)}
                    disabled={isPending || goal.progress >= 100}
                  >
                    +25%
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
