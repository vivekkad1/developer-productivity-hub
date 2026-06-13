import { getHabits } from "@/actions/habits";
import { HabitList } from "@/features/habits/components/HabitList";
import { HabitForm } from "@/features/habits/components/HabitForm";

export default async function HabitsPage() {
  const habits = await getHabits();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Habit Tracker</h1>
        <p className="text-muted-foreground">
          Build productive habits and track your streaks.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-4">
          <HabitForm />
        </div>
        <div className="md:col-span-8">
          <HabitList initialHabits={habits} />
        </div>
      </div>
    </div>
  );
}
