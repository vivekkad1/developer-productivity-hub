"use client";

import { useState } from "react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { 
  User, 
  Award, 
  Flame, 
  Rocket, 
  Code2, 
  Zap, 
  Bookmark, 
  Coffee, 
  Heart,
  TrendingUp,
  Compass
} from "@/components/ui/google-icon";
import { cn } from "@/lib/utils";
import { useFeedStore } from "../useFeedStore";

interface LeftSidebarWidgetProps {
  user: {
    name: string;
    handle: string;
    avatar?: string;
    title?: string;
    jobRole?: string;
    company?: string;
  };
  streak: number;
}

export function LeftSidebarWidget({ user, streak }: LeftSidebarWidgetProps) {
  const { activeTab, setActiveTab, setFilterTag } = useFeedStore();
  const [selectedMood, setSelectedMood] = useState<string>("flow");

  const moods = [
    { id: "flow", label: "⚡ Flow", desc: "In the zone" },
    { id: "fire", label: "🔥 High", desc: "Shipping fast" },
    { id: "coffee", label: "☕ Coffee", desc: "Refueling" },
    { id: "zen", label: "🧘 Zen", desc: "Refactoring" },
  ];

  const channels = [
    { id: "for-you", label: "Dev Community Feed", icon: Compass },
    { id: "my-logs", label: "My Logs & Wins", icon: User },
    { id: "milestones", label: "Shipped & Milestones", icon: Rocket },
    { id: "code", label: "Code & Snippets", icon: Code2 },
  ];

  return (
    <div className="space-y-4">
      {/* Mini Profile Card */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-xs text-card-foreground">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12 border-2 border-border">
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback className="bg-secondary text-foreground text-sm font-mono font-bold">
              {user.name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-sm truncate text-foreground">
              {user.name}
            </h3>
            <p className="text-xs font-mono text-muted-foreground truncate">
              @{user.handle}
            </p>
            <p className="text-[11px] font-mono text-muted-foreground/80 truncate mt-0.5">
              {user.jobRole || user.title || "Full-Stack Engineer"}
              {user.company ? ` @ ${user.company}` : ""}
            </p>
          </div>
        </div>

        {/* Minimal Quick Stats */}
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3 text-center">
          <div className="rounded-lg bg-secondary/50 p-2">
            <p className="text-xs font-mono text-muted-foreground">Streak</p>
            <p className="text-sm font-bold font-mono text-foreground flex items-center justify-center gap-1">
              <Flame className="h-3.5 w-3.5 text-foreground" /> {streak}d
            </p>
          </div>
          <div className="rounded-lg bg-secondary/50 p-2">
            <p className="text-xs font-mono text-muted-foreground">Reputation</p>
            <p className="text-sm font-bold font-mono text-foreground flex items-center justify-center gap-1">
              <Award className="h-3.5 w-3.5 text-foreground" /> 98
            </p>
          </div>
        </div>

        {/* View Profile Action */}
        <div className="mt-3">
          <Link href="/profile">
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs font-mono gap-1.5 border-border hover:bg-foreground hover:text-background transition-all"
            >
              <User className="h-3.5 w-3.5" />
              <span>Full Profile & Analytics</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Feed Channels Navigation */}
      <div className="rounded-xl border border-border bg-card p-3 shadow-xs text-card-foreground">
        <p className="px-2 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider text-muted-foreground">
          Feed Channels
        </p>
        <div className="mt-1 space-y-1">
          {channels.map((chan) => {
            const Icon = chan.icon;
            const isActive = activeTab === chan.id;
            return (
              <button
                key={chan.id}
                onClick={() => {
                  setActiveTab(chan.id as any);
                  setFilterTag(null);
                }}
                className={cn(
                  "w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-mono transition-colors text-left",
                  isActive
                    ? "bg-foreground text-background font-semibold"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{chan.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Mood / Energy Check-in */}
      <div className="rounded-xl border border-border bg-card p-3 shadow-xs text-card-foreground">
        <div className="flex items-center justify-between px-1">
          <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-muted-foreground">
            Energy Check-in
          </p>
          <span className="text-[10px] font-mono text-muted-foreground">Today</span>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {moods.map((m) => (
            <button
              key={m.id}
              onClick={() => setSelectedMood(m.id)}
              className={cn(
                "flex flex-col items-center rounded-lg border p-1.5 text-center transition-all",
                selectedMood === m.id
                  ? "border-foreground bg-secondary font-semibold text-foreground shadow-xs"
                  : "border-border bg-transparent text-muted-foreground hover:border-foreground/30 hover:text-foreground"
              )}
            >
              <span className="text-xs font-mono">{m.label}</span>
              <span className="text-[9px] font-mono text-muted-foreground">{m.desc}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
