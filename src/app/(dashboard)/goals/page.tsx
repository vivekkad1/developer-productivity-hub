import { getGoals } from "@/actions/goals";
import { GoalList } from "@/features/goals/components/GoalList";
import { GoalForm } from "@/features/goals/components/GoalForm";

export default async function GoalsPage() {
  const goals = await getGoals();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Goals System</h1>
        <p className="text-muted-foreground">
          Set and track your weekly and monthly goals.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-4">
          <GoalForm />
        </div>
        <div className="md:col-span-8">
          <GoalList initialGoals={goals} />
        </div>
      </div>
    </div>
  );
}
