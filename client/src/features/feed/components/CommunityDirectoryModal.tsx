"use client";

import { useState, useMemo } from "react";
import { CommunityMember, userApi } from "@/api/client";
import { useFeedStore } from "../useFeedStore";
import { FeedAuthor } from "../types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  X,
  Search,
  Users,
  Flame,
  Check,
  UserPlus,
  Mail,
  ExternalLink,
  Briefcase,
  Building,
  MapPin,
  Code2,
} from "@/components/ui/google-icon";
import { cn } from "@/lib/utils";

interface CommunityDirectoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  members: CommunityMember[];
}

export function CommunityDirectoryModal({
  isOpen,
  onClose,
  members,
}: CommunityDirectoryModalProps) {
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "connected" | "streaks">("all");
  const { setSelectedProfileUser, isUserConnected, toggleConnectUser } = useFeedStore();

  const handleConnect = (member: CommunityMember, e: React.MouseEvent) => {
    e.stopPropagation();
    const targetIdentifier = member._id || member.handle;
    toggleConnectUser(targetIdentifier);
    if (member._id) {
      userApi.toggleConnect(member._id).catch(() => {});
    }
  };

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

  // Filtered members list
  const filteredMembers = useMemo(() => {
    const query = search.toLowerCase().trim();

    return members.filter((m) => {
      // 1. Text search matching name, handle, role, company, skills
      const matchesSearch =
        !query ||
        m.name.toLowerCase().includes(query) ||
        m.handle.toLowerCase().includes(query) ||
        (m.title && m.title.toLowerCase().includes(query)) ||
        (m.company && m.company.toLowerCase().includes(query)) ||
        (m.skills && m.skills.some((s) => s.toLowerCase().includes(query)));

      if (!matchesSearch) return false;

      // 2. Tab filter
      const connected = isUserConnected(m._id || m.handle);
      if (filterMode === "connected") return connected;
      if (filterMode === "streaks") return m.streak > 0;

      return true;
    });
  }, [members, search, filterMode, isUserConnected]);

  const connectedCount = useMemo(() => {
    return members.filter((m) => isUserConnected(m._id || m.handle)).length;
  }, [members, isUserConnected]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl text-card-foreground">
        {/* Top Header */}
        <div className="flex items-center justify-between p-5 border-b border-border bg-secondary/20">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground text-background font-bold shadow-xs">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight text-foreground flex items-center gap-2">
                <span>Developer Community</span>
                <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground font-normal">
                  {members.length} registered
                </span>
              </h2>
              <p className="text-xs text-muted-foreground">
                Connect and collaborate with developers building on Developer Productivity Hub.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
            aria-label="Close directory"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="p-4 border-b border-border space-y-3 bg-card">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search builders by name, role, company, or skills (e.g. React, Go, Python)..."
              className="w-full pl-9 pr-9 py-2 text-xs rounded-xl border border-border bg-secondary/50 placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setFilterMode("all")}
              className={cn(
                "px-3 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer",
                filterMode === "all"
                  ? "bg-foreground text-background font-semibold shadow-xs"
                  : "bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary"
              )}
            >
              All Builders ({members.length})
            </button>

            <button
              onClick={() => setFilterMode("connected")}
              className={cn(
                "px-3 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5",
                filterMode === "connected"
                  ? "bg-foreground text-background font-semibold shadow-xs"
                  : "bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary"
              )}
            >
              <Check className="h-3 w-3 text-emerald-500" />
              <span>Connected ({connectedCount})</span>
            </button>

            <button
              onClick={() => setFilterMode("streaks")}
              className={cn(
                "px-3 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5",
                filterMode === "streaks"
                  ? "bg-foreground text-background font-semibold shadow-xs"
                  : "bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary"
              )}
            >
              <Flame className="h-3 w-3 text-amber-500" />
              <span>Active Streaks</span>
            </button>
          </div>
        </div>

        {/* Members Grid / List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filteredMembers.length > 0 ? (
            filteredMembers.map((member) => {
              const connected = isUserConnected(member._id || member.handle);

              return (
                <div
                  key={member._id || member.handle}
                  onClick={() => handleOpenProfile(member)}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-border bg-secondary/30 hover:bg-secondary/60 transition-all cursor-pointer hover:border-foreground/30 shadow-xs"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <Avatar className="h-10 w-10 border border-border shrink-0">
                      {member.avatar ? <AvatarImage src={member.avatar} alt={member.name} /> : null}
                      <AvatarFallback className="text-xs font-mono font-bold bg-secondary text-foreground">
                        {member.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="text-xs font-semibold text-foreground group-hover:underline truncate">
                          {member.name}
                        </h4>
                        {member.isCurrentUser && (
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-secondary text-muted-foreground">
                            You
                          </span>
                        )}
                        <span className="text-[11px] font-mono text-muted-foreground">
                          @{member.handle}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground truncate">
                        <span className="flex items-center gap-1">
                          <Briefcase className="h-3 w-3" />
                          {member.title || "Full-Stack Engineer"}
                        </span>
                        {member.company && (
                          <span className="flex items-center gap-1">
                            • <Building className="h-3 w-3" />
                            {member.company}
                          </span>
                        )}
                        {member.location && (
                          <span className="hidden md:flex items-center gap-1">
                            • <MapPin className="h-3 w-3" />
                            {member.location}
                          </span>
                        )}
                      </div>

                      {/* Verified skills preview */}
                      {member.skills && member.skills.length > 0 && (
                        <div className="flex items-center gap-1 flex-wrap pt-0.5">
                          {member.skills.slice(0, 4).map((s, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] font-mono px-1.5 py-0.2 rounded border border-border bg-secondary text-muted-foreground"
                            >
                              {s}
                            </span>
                          ))}
                          {member.skills.length > 4 && (
                            <span className="text-[10px] font-mono text-muted-foreground">
                              +{member.skills.length - 4}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions & Streak */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    {member.streak > 0 && (
                      <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-secondary border border-border text-[11px] font-mono font-semibold text-foreground">
                        <Flame className="h-3.5 w-3.5 text-amber-500" />
                        <span>{member.streak}d</span>
                      </div>
                    )}

                    {!member.isCurrentUser && (
                      <>
                        <button
                          onClick={(e) => handleConnect(member, e)}
                          className={cn(
                            "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-xs",
                            connected
                              ? "bg-emerald-500 text-white"
                              : "bg-foreground text-background hover:opacity-90"
                          )}
                        >
                          {connected ? (
                            <>
                              <Check className="h-3 w-3" />
                              <span>Connected</span>
                            </>
                          ) : (
                            <>
                              <UserPlus className="h-3 w-3" />
                              <span>Connect</span>
                            </>
                          )}
                        </button>

                        {member.email && (
                          <a
                            href={`mailto:${member.email}?subject=Connecting%20via%20Developer%20Productivity%20Hub`}
                            onClick={(e) => e.stopPropagation()}
                            className="p-1.5 rounded-lg border border-border bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
                            title={`Send email to ${member.name}`}
                          >
                            <Mail className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center rounded-xl border border-dashed border-border bg-secondary/20">
              <Users className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-xs font-medium text-foreground">No matching developers found</p>
              <p className="text-[11px] font-mono text-muted-foreground mt-1">
                Try searching for different keywords, skills, or clearing filters.
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 border-t border-border bg-secondary/30 flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono text-[11px]">
            Tip: Click on any developer to view their full bio, resume, and code profiles.
          </span>
          <button
            onClick={onClose}
            className="px-3 py-1 text-xs font-mono font-medium rounded-lg border border-border bg-background hover:bg-secondary text-foreground transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

