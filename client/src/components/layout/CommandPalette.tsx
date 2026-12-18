"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUIStore } from "@/stores/useUIStore";
import {
  LayoutDashboard,
  CheckSquare,
  Activity,
  Target,
  BookOpen,
  Newspaper,
  GitBranch,
  Code2,
  Search,
  X,
  Home,
} from "@/components/ui/google-icon";

const commands = [
  { group: "Navigation", name: "Landing Page (Home)", href: "/", icon: Home },
  { group: "Navigation", name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { group: "Navigation", name: "Tasks (Daily Planner)", href: "/tasks", icon: CheckSquare },
  { group: "Navigation", name: "Habits (Tracker & Streaks)", href: "/habits", icon: Activity },
  { group: "Navigation", name: "Goals (Weekly & Monthly)", href: "/goals", icon: Target },
  { group: "Navigation", name: "Learning Tracker", href: "/learning", icon: BookOpen },
  { group: "Integrations", name: "GitHub Dashboard", href: "/github", icon: GitBranch },
  { group: "Integrations", name: "LeetCode Analytics", href: "/leetcode", icon: Code2 },
  { group: "Integrations", name: "Developer News", href: "/news", icon: Newspaper },
];

export function CommandPalette() {
  const router = useRouter();
  const { isCommandPaletteOpen, setCommandPaletteOpen } = useUIStore();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen(!isCommandPaletteOpen);
      }
      if (e.key === "Escape" && isCommandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCommandPaletteOpen, setCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  const filteredCommands = commands.filter((cmd) =>
    cmd.name.toLowerCase().includes(query.toLowerCase()) ||
    cmd.group.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (href: string) => {
    setCommandPaletteOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150"
        onClick={() => setCommandPaletteOpen(false)}
      />

      {/* Dialog box */}
      <div className="relative w-full max-w-lg overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl animate-in zoom-in-95 duration-150 z-50">
        <div className="flex items-center px-4 border-b border-border">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground mr-3" />
          <input
            autoFocus
            type="text"
            placeholder="Type a command or jump to..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex h-11 w-full bg-transparent text-sm placeholder:text-muted-foreground outline-none text-foreground"
          />
          <button
            onClick={() => setCommandPaletteOpen(false)}
            className="text-muted-foreground hover:text-foreground p-1 rounded cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-72 overflow-y-auto p-2 space-y-0.5">
          {filteredCommands.length === 0 ? (
            <div className="py-6 text-center text-xs text-muted-foreground font-mono">
              No results found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            filteredCommands.map((cmd) => (
              <button
                key={cmd.name}
                onClick={() => handleSelect(cmd.href)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-foreground hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer group text-left"
              >
                <div className="flex items-center gap-3">
                  <cmd.icon className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                  <span className="font-medium text-xs sm:text-sm">{cmd.name}</span>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground uppercase px-2 py-0.5 rounded bg-muted border border-border">
                  {cmd.group}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
