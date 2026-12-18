"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Task, tasksApi, CommunityMember, userApi } from "@/api/client";
import { useFeedStore } from "../useFeedStore";
import { CommunityDirectoryModal } from "./CommunityDirectoryModal";
import { FeedAuthor } from "../types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  CheckSquare, 
  TrendingUp, 
  Flame, 
  ArrowRight, 
  Check, 
  ExternalLink,
  Zap,
  Coffee,
  Hash,
  Users,
  UserPlus
} from "@/components/ui/google-icon";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface RightSidebarWidgetProps {
  tasks: Task[];
  onTasksUpdated?: (updated: Task[]) => void;
  currentStreak?: number;
  currentUser?: { name: string; handle: string; avatar?: string };
  /** DEV.to trending tags (passed when the "for-you" tab is active) */
  devTrendingTags?: { tag: string; count: number }[];
  devSelectedTag?: string | null;
  onDevTagClick?: (tag: string | null) => void;
  communityMembers?: CommunityMember[];
}

export function RightSidebarWidget({
  tasks,
  onTasksUpdated,
  currentStreak = 0,
  currentUser,
  devTrendingTags,
  devSelectedTag,
  onDevTagClick,
  communityMembers = [],
}: RightSidebarWidgetProps) {
  const { posts, filterTag, setFilterTag, setSelectedProfileUser, isUserConnected, toggleConnectUser } = useFeedStore();
  const [selectedMood, setSelectedMood] = useState<string>("flow");
  const [showDirectoryModal, setShowDirectoryModal] = useState<boolean>(false);

  const handleOpenProfile = (member: CommunityMember) => {
    const author: FeedAuthor = {
      name: member.name,
      handle: member.handle,
      avatar: member.avatar || "",
      title: member.title || "Full-Stack Engineer",
      company: member.company || "",
      experience: member.experience || "",
      location: member.location || "",
      bio: member.bio || "",
      skills: member.skills || [],
      resumeUrl: member.resumeUrl || "",
      githubUsername: member.githubUsername || "",
      leetcodeUsername: member.leetcodeUsername || "",
      website: member.website || "",
      email: member.email || "",
      isCurrentUser: member.isCurrentUser,
    };
    setSelectedProfileUser(author);
  };

  const handleConnectToggle = (member: CommunityMember, e: React.MouseEvent) => {
    e.stopPropagation();
    const id = member._id || member.handle;
    toggleConnectUser(id);
    if (member._id) {
      userApi.toggleConnect(member._id).catch(() => {});
    }
  };

  // Derive real trending topics dynamically from real user posts
  const trendingTopics = useMemo(() => {
    const tagCounts: Record<string, number> = {};
    posts.forEach((post) => {
      post.tags?.forEach((t) => {
        const clean = t.toLowerCase().replace(/^#/, "").trim();
        if (clean) {
          tagCounts[clean] = (tagCounts[clean] || 0) + 1;
        }
      });
    });

    return Object.entries(tagCounts)
      .map(([tag, count]) => ({
        tag,
        count: `${count} ${count === 1 ? "log" : "logs"}`,
      }))
      .sort((a, b) => parseInt(b.count) - parseInt(a.count))
      .slice(0, 6);
  }, [posts]);

  const handleToggleTask = async (task: Task) => {
    try {
      const updated = await tasksApi.updateTask(task._id, {
        isCompleted: !task.isCompleted,
      });
      const newTasks = tasks.map((t) => (t._id === task._id ? updated : t));
      onTasksUpdated?.(newTasks);
    } catch {
      // optimistic fallback
      const newTasks = tasks.map((t) =>
        t._id === task._id ? { ...t, isCompleted: !t.isCompleted } : t
      );
      onTasksUpdated?.(newTasks);
    }
  };

  const topTasks = tasks.slice(0, 3);

  return (
    <div className="space-y-4">
      {/* 1. Today's Minimal Focus (Glanceable, NOT overwhelming) */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-xs text-card-foreground">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <CheckSquare className="h-4 w-4 text-foreground" />
            <h3 className="text-xs font-mono font-bold tracking-tight text-foreground uppercase">
              Today's Focus
            </h3>
          </div>
          <Link
            href="/tasks"
            className="text-[11px] font-mono text-muted-foreground hover:text-foreground flex items-center gap-0.5 transition-colors"
          >
            <span>All Tasks</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="mt-3 space-y-2">
          {topTasks.length > 0 ? (
            topTasks.map((task) => (
              <div
                key={task._id}
                onClick={() => handleToggleTask(task)}
                className="group flex items-start gap-2.5 rounded-lg border border-border bg-secondary/40 p-2 text-xs transition-colors hover:border-foreground/30 cursor-pointer"
              >
                <div
                  className={cn(
                    "mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border transition-colors",
                    task.isCompleted
                      ? "border-foreground bg-foreground text-background"
                      : "border-muted-foreground/60 group-hover:border-foreground"
                  )}
                >
                  {task.isCompleted && <Check className="h-3 w-3 stroke-[3]" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "truncate text-xs font-medium text-foreground transition-all",
                      task.isCompleted && "line-through text-muted-foreground"
                    )}
                  >
                    {task.title}
                  </p>
                  {task.priority && (
                    <span className="text-[10px] font-mono text-muted-foreground uppercase">
                      {task.priority}
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-lg border border-dashed border-border p-3 text-center">
              <p className="text-xs font-mono text-muted-foreground">
                No active tasks.
              </p>
              <Link
                href="/tasks"
                className="mt-1 inline-block text-[11px] font-mono text-foreground underline"
              >
                Add focus task
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* 2. Trending Topics — DEV.to tags when on "for-you", otherwise local post tags */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-xs text-card-foreground">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="h-4 w-4 text-foreground" />
            <h3 className="text-xs font-mono font-bold tracking-tight text-foreground uppercase">
              {devTrendingTags ? "DEV.to Trending" : "Trending Topics"}
            </h3>
          </div>
          {devTrendingTags
            ? devSelectedTag && (
                <button
                  onClick={() => onDevTagClick?.(null)}
                  className="text-[10px] font-mono text-muted-foreground hover:text-foreground underline cursor-pointer"
                >
                  Clear filter
                </button>
              )
            : filterTag && (
                <button
                  onClick={() => setFilterTag(null)}
                  className="text-[10px] font-mono text-muted-foreground hover:text-foreground underline cursor-pointer"
                >
                  Clear filter
                </button>
              )}
        </div>

        {/* DEV.to trending tags */}
        {devTrendingTags && devTrendingTags.length > 0 && (
          <div className="mt-3 space-y-1.5">
            {devTrendingTags.map(({ tag, count }) => {
              const isSelected = devSelectedTag === tag;
              return (
                <button
                  key={tag}
                  onClick={() => onDevTagClick?.(isSelected ? null : tag)}
                  className={cn(
                    "w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-mono transition-colors text-left cursor-pointer",
                    isSelected
                      ? "bg-foreground text-background font-semibold"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <span className="truncate">#{tag}</span>
                  <span className="text-[10px] opacity-60">{count} articles</span>
                </button>
              );
            })}
          </div>
        )}

        {/* DEV.to – no tags yet (still loading) */}
        {devTrendingTags && devTrendingTags.length === 0 && (
          <div className="mt-3 p-3 rounded-lg border border-dashed border-border bg-secondary/20 text-center">
            <p className="text-[11px] font-mono text-muted-foreground">
              Loading DEV Community topics…
            </p>
          </div>
        )}

        {/* Local community post tags */}
        {!devTrendingTags && trendingTopics.length > 0 && (
          <div className="mt-3 space-y-1.5">
            {trendingTopics.map((topic) => {
              const isSelected = filterTag === topic.tag;
              return (
                <button
                  key={topic.tag}
                  onClick={() => setFilterTag(isSelected ? null : topic.tag)}
                  className={cn(
                    "w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-mono transition-colors text-left cursor-pointer",
                    isSelected
                      ? "bg-foreground text-background font-semibold"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <span className="truncate">#{topic.tag}</span>
                  <span className="text-[10px] opacity-75">{topic.count}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Local – no tags yet */}
        {!devTrendingTags && trendingTopics.length === 0 && (
          <div className="mt-3 p-3 rounded-lg border border-dashed border-border bg-secondary/20 text-center">
            <p className="text-[11px] font-mono text-muted-foreground">
              No trending topics yet. Add <span className="text-foreground font-semibold">#tags</span> to your logs to create community channels.
            </p>
          </div>
        )}
      </div>

      {/* 3. Community Builders & Streaks (Live Registered Users & Connections) */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-xs text-card-foreground">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Users className="h-4 w-4 text-foreground" />
            <h3 className="text-xs font-mono font-bold tracking-tight text-foreground uppercase">
              Community Builders
            </h3>
          </div>
          <button
            onClick={() => setShowDirectoryModal(true)}
            className="text-[10px] font-mono text-muted-foreground hover:text-foreground underline cursor-pointer"
          >
            Explore All ({communityMembers.length || 1})
          </button>
        </div>

        {/* Live Registered Builders List */}
        <div className="mt-3 space-y-2">
          {communityMembers && communityMembers.length > 0 ? (
            communityMembers.slice(0, 4).map((member, idx) => {
              const connected = isUserConnected(member._id || member.handle);
              return (
                <div
                  key={member._id || member.handle}
                  onClick={() => handleOpenProfile(member)}
                  className="group flex items-center justify-between gap-2 p-2 rounded-lg border border-border bg-secondary/30 hover:bg-secondary/60 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-mono font-bold text-muted-foreground w-4 text-center">
                      #{idx + 1}
                    </span>
                    <Avatar className="h-7 w-7 border border-border shrink-0">
                      {member.avatar ? <AvatarImage src={member.avatar} alt={member.name} /> : null}
                      <AvatarFallback className="text-[10px] font-mono bg-secondary text-foreground font-bold">
                        {member.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate text-foreground leading-tight group-hover:underline">
                        {member.name} {member.isCurrentUser ? "(You)" : ""}
                      </p>
                      <p className="text-[10px] font-mono text-muted-foreground truncate">
                        {member.title || `@${member.handle}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {member.streak > 0 && (
                      <div className="flex items-center gap-0.5 font-mono text-[11px] font-semibold text-foreground">
                        <Flame className="h-3 w-3 text-amber-500" />
                        <span>{member.streak}d</span>
                      </div>
                    )}
                    {!member.isCurrentUser && (
                      <button
                        onClick={(e) => handleConnectToggle(member, e)}
                        className={cn(
                          "px-2 py-0.5 rounded text-[10px] font-semibold transition-all cursor-pointer",
                          connected
                            ? "bg-emerald-500 text-white"
                            : "bg-secondary border border-border hover:bg-foreground hover:text-background text-foreground"
                        )}
                        title={connected ? "Connected" : "Connect with developer"}
                      >
                        {connected ? "✓" : "+ Connect"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="flex items-center justify-between gap-2 p-2 rounded-lg border border-border bg-secondary/30">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-mono font-bold text-foreground w-4 text-center">
                  #1
                </span>
                <Avatar className="h-7 w-7 border border-border">
                  {currentUser?.avatar ? <AvatarImage src={currentUser.avatar} alt={currentUser.name} /> : null}
                  <AvatarFallback className="text-[10px] font-mono bg-secondary text-foreground font-bold">
                    {(currentUser?.name || "Dev").slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate text-foreground leading-tight">
                    {currentUser?.name || "You"} (You)
                  </p>
                  <p className="text-[10px] font-mono text-muted-foreground truncate">
                    @{currentUser?.handle || "you"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 font-mono text-xs font-bold text-foreground">
                <Flame className="h-3 w-3 text-amber-500" />
                <span>{currentStreak}d</span>
              </div>
            </div>
          )}

          <button
            onClick={() => setShowDirectoryModal(true)}
            className="w-full mt-2 py-1.5 px-2 rounded-lg border border-dashed border-border bg-secondary/20 hover:bg-secondary/50 text-[11px] font-mono text-foreground flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <UserPlus className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Connect with other builders →</span>
          </button>
        </div>
      </div>

      {/* 4. Quick Daily Energy Check-in */}
      <div className="rounded-xl border border-border bg-card p-3.5 shadow-xs text-card-foreground">
        <div className="flex items-center justify-between px-1">
          <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-muted-foreground">
            Energy Check-in
          </p>
          <span className="text-[10px] font-mono text-muted-foreground">Today</span>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {[
            { id: "flow", label: "⚡ Flow", desc: "In the zone" },
            { id: "fire", label: "🔥 High", desc: "Shipping fast" },
            { id: "coffee", label: "☕ Coffee", desc: "Refueling" },
            { id: "zen", label: "🧘 Zen", desc: "Refactoring" },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setSelectedMood(m.id);
              }}
              className={cn(
                "flex flex-col items-center rounded-lg border p-1.5 text-center transition-all cursor-pointer",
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

      {/* Community Directory & Connect Modal */}
      <CommunityDirectoryModal
        isOpen={showDirectoryModal}
        onClose={() => setShowDirectoryModal(false)}
        members={communityMembers}
      />
    </div>
  );
}
