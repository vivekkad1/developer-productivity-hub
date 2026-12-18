"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUIStore } from "@/stores/useUIStore";
import { cn } from "@/lib/utils";
import {
  Compass,
  CheckSquare,
  Activity,
  Target,
  BookOpen,
  Newspaper,
  GitBranch,
  Code2,
  X,
  Terminal,
  User,
  PanelLeftClose,
} from "@/components/ui/google-icon";

interface NavItem {
  name: string;
  href: string;
  icon: any;
}

const workspaceNav: NavItem[] = [
  { name: "Dev Feed", href: "/dashboard", icon: Compass },
  { name: "Tasks", href: "/tasks", icon: CheckSquare },
  { name: "Habits", href: "/habits", icon: Activity },
  { name: "Goals", href: "/goals", icon: Target },
  { name: "Learning", href: "/learning", icon: BookOpen },
  { name: "Profile & Progress", href: "/profile", icon: User },
];

const telemetryNav: NavItem[] = [
  { name: "GitHub", href: "/github", icon: GitBranch },
  { name: "LeetCode", href: "/leetcode", icon: Code2 },
  { name: "Tech News", href: "/news", icon: Newspaper },
];

export function Sidebar() {
  const pathname = usePathname();
  const { isSidebarOpen, setSidebarOpen, toggleSidebar } = useUIStore();

  // Keyboard shortcut: Ctrl+B or Cmd+B to toggle sidebar drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleSidebar();
      }
      if (e.key === "Escape" && isSidebarOpen) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSidebarOpen, toggleSidebar, setSidebarOpen]);

  const renderNavGroup = (title: string, items: NavItem[]) => (
    <div className="space-y-1">
      <div className="px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        <span>{title}</span>
      </div>
      {items.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.name}
            href={item.href}
            prefetch={true}
            onClick={() => setSidebarOpen(false)}
            className={cn(
              "group flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-all duration-150",
              isActive
                ? "bg-foreground text-background font-semibold shadow-xs"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <item.icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive ? "text-background" : "text-muted-foreground group-hover:text-foreground"
                )}
              />
              <span className="truncate">{item.name}</span>
            </div>
          </Link>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Backdrop overlay when open (works on all screen sizes) */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* On-Demand Slide-over Navigation Drawer */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-card shadow-2xl transition-transform duration-250 ease-out",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Brand Header & Close Button */}
        <div className="flex h-14 items-center justify-between px-4 border-b border-border">
          <Link
            href="/"
            onClick={() => setSidebarOpen(false)}
            title="Go to Landing Page"
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-foreground text-background font-bold text-xs shadow-xs group-hover:scale-105 transition-transform">
              <Terminal className="h-4 w-4" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight text-foreground group-hover:opacity-80 transition-opacity">
                DevHub
              </span>
              <span className="text-[10px] font-mono text-muted-foreground leading-none">
                Developer Platform
              </span>
            </div>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            title="Close navigation"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Navigation */}
        <nav className="flex-1 space-y-4 px-3 py-4 overflow-y-auto">
          {renderNavGroup("Workspaces", workspaceNav)}
          {renderNavGroup("Integrations", telemetryNav)}
        </nav>

        {/* Footer info */}
        <div className="p-3 border-t border-border bg-secondary/30">
          <div className="flex items-center gap-2 text-xs text-muted-foreground px-2 py-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-foreground text-xs font-mono">Workspace</span>
          </div>
        </div>
      </aside>
    </>
  );
}
