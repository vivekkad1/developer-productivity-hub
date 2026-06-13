import { getLearningGoals } from "@/actions/learning";
import { LearningList } from "@/features/learning/components/LearningList";
import { LearningForm } from "@/features/learning/components/LearningForm";

export default async function LearningPage() {
  const goals = await getLearningGoals();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Learning Tracker</h1>
        <p className="text-muted-foreground">
          Track your progress on courses, books, and tutorials.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-4">
          <LearningForm />
        </div>
        <div className="md:col-span-8">
          <LearningList initialGoals={goals} />
        </div>
      </div>
    </div>
  );
}
