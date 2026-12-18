"use client";

import { useEffect, useState } from "react";
import { learningApi, LearningGoal } from "@/api/client";
import { LearningList } from "@/features/learning/components/LearningList";
import { LearningForm } from "@/features/learning/components/LearningForm";
import { BookOpen, Loader2 } from "@/components/ui/google-icon";

export default function LearningPage() {
  const [goals, setGoals] = useState<LearningGoal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLearning() {
      try {
        const data = await learningApi.getGoals();
        setGoals(data || []);
      } catch (err) {
        console.error("Failed to load learning goals:", err);
      } finally {
        setLoading(false);
      }
    }
    loadLearning();
  }, []);

  const handleLearningCreated = (newGoal: LearningGoal) => {
    setGoals((prev) => [newGoal, ...prev]);
  };

  const handleLearningUpdated = (updated: LearningGoal) => {
    setGoals((prev) => prev.map((g) => (g._id === updated._id ? updated : g)));
  };

  const handleLearningDeleted = (id: string) => {
    setGoals((prev) => prev.filter((g) => g._id !== id));
  };

  const avgProgress = goals.length > 0 ? Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / goals.length) : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Elevated Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono border border-border bg-secondary text-muted-foreground">
              <BookOpen className="h-3 w-3 text-indigo-500" />
              WORKSPACE // KNOWLEDGE & ROADMAPS
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold tracking-tight text-foreground">
            Continuous Learning & Study Topics
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Track engineering books, system design courses, deep-dive topics, and skill trees.
          </p>
        </div>

        {/* Glanceable Metrics Chips */}
        {!loading && goals.length > 0 && (
          <div className="flex items-center gap-2 sm:self-center">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card shadow-xs">
              <span className="text-[11px] font-mono text-muted-foreground">Active Topics:</span>
              <span className="text-xs font-mono font-bold text-foreground">
                {goals.length}
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 font-semibold">
                {avgProgress}% Progress
              </span>
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-foreground" />
        </div>
      ) : (
        <div className="grid gap-6 grid-cols-1 lg:grid-cols-12 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-4">
            <LearningForm onLearningCreated={handleLearningCreated} />
          </div>
          <div className="lg:col-span-8 space-y-4">
            <LearningList
              goals={goals}
              onLearningUpdated={handleLearningUpdated}
              onLearningDeleted={handleLearningDeleted}
            />
          </div>
        </div>
      )}
    </div>
  );
}
