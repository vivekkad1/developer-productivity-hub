import { getTasks } from "@/actions/tasks";
import { TaskList } from "@/features/tasks/components/TaskList";
import { TaskForm } from "@/features/tasks/components/TaskForm";

export default async function TasksPage() {
  const tasks = await getTasks();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Daily Planner</h1>
        <p className="text-muted-foreground">
          Manage your tasks, priorities, and categories.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-4">
          <TaskForm />
        </div>
        <div className="md:col-span-8">
          <TaskList initialTasks={tasks} />
        </div>
      </div>
    </div>
  );
}
