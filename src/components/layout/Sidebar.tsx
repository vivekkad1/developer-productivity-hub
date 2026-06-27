"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUIStore } from "@/stores/useUIStore";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  CheckSquare,
  Activity,
  Target,
  BookOpen,
  Newspaper,
  GitBranch,
  Code2,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Tasks", href: "/tasks", icon: CheckSquare },
  { name: "Habits", href: "/habits", icon: Activity },
  { name: "Goals", href: "/goals", icon: Target },
  { name: "Learning", href: "/learning", icon: BookOpen },
  { name: "GitHub", href: "/github", icon: GitBranch },
  { name: "LeetCode", href: "/leetcode", icon: Code2 },
  { name: "News", href: "/news", icon: Newspaper },
];

export function Sidebar() {
  const pathname = usePathname();
  const { isSidebarOpen } = useUIStore();

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 transform border-r bg-card transition-transform duration-200 ease-in-out md:relative md:translate-x-0",
        !isSidebarOpen && "-translate-x-full"
      )}
    >
      <div className="flex h-16 items-center px-4 border-b">
        <Target className="h-6 w-6 mr-2 text-primary flex-shrink-0" />
        <span className="font-bold text-sm tracking-tight leading-tight">Developer Productivity Hub</span>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              prefetch={true}
              key={item.name}
              href={item.href}
              className={cn(
                "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon
                className={cn(
                  "mr-3 h-5 w-5 flex-shrink-0",
                  isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                )}
                aria-hidden="true"
              />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
