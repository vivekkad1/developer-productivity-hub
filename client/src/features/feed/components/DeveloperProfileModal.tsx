"use client";

import { useState } from "react";
import { useFeedStore } from "../useFeedStore";
import { userApi } from "@/api/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  X,
  User,
  Mail,
  Briefcase,
  Building,
  MapPin,
  Calendar,
  Code2,
  GitBranch,
  Globe,
  FileText,
  ExternalLink,
  ShieldCheck,
  Share2,
  Check,
  Zap,
} from "@/components/ui/google-icon";

export function DeveloperProfileModal() {
  const { selectedProfileUser, setSelectedProfileUser, isUserConnected, toggleConnectUser } = useFeedStore();
  const [copiedLink, setCopiedLink] = useState(false);

  if (!selectedProfileUser) return null;

  const user = selectedProfileUser;
  const isConnected = isUserConnected((user as any)._id || user.handle);

  const handleToggleConnect = () => {
    const targetIdentifier = (user as any)._id || user.handle;
    toggleConnectUser(targetIdentifier);
    if ((user as any)._id) {
      userApi.toggleConnect((user as any)._id).catch(() => {});
    }
  };

  const resumeHref = user.resumeUrl
    ? user.resumeUrl.startsWith("http://") || user.resumeUrl.startsWith("https://")
      ? user.resumeUrl
      : `https://${user.resumeUrl}`
    : "";

  const websiteHref = user.website
    ? user.website.startsWith("http://") || user.website.startsWith("https://")
      ? user.website
      : `https://${user.website}`
    : "";

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      const shareUrl = `${window.location.origin}/profile?user=${encodeURIComponent(user.handle)}`;
      navigator.clipboard.writeText(shareUrl).then(() => {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card p-6 sm:p-7 shadow-2xl text-card-foreground">
        {/* Subtle accent bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-primary to-cyan-500" />

        {/* Top Header Controls */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono border border-emerald-500/20 bg-emerald-500/10 text-emerald-500 font-medium">
              <ShieldCheck className="h-3 w-3 text-emerald-500" />
              Developer Profile
            </span>
            {user.experience && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono border border-border bg-secondary text-muted-foreground">
                <Calendar className="h-3 w-3" />
                {user.experience}
              </span>
            )}
          </div>

          <button
            onClick={() => setSelectedProfileUser(null)}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
            aria-label="Close profile"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User Identity Header */}
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16 rounded-2xl border-2 border-border bg-secondary shadow-md shrink-0">
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback className="bg-secondary text-foreground text-xl font-bold font-mono">
              {user.name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                {user.name}
              </h2>
              {user.isCurrentUser && (
                <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
                  You
                </span>
              )}
            </div>

            <p className="text-xs font-mono text-muted-foreground">
              @{user.handle}
            </p>

            {/* Job role & Company */}
            <div className="flex items-center gap-1.5 flex-wrap text-xs font-medium text-foreground pt-0.5">
              <span className="inline-flex items-center gap-1 text-foreground font-semibold">
                <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
                {user.title || "Full-Stack Engineer"}
              </span>
              {user.company && (
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  • <Building className="h-3 w-3 text-muted-foreground" />
                  {user.company}
                </span>
              )}
            </div>

            {/* Location */}
            {user.location && (
              <p className="text-xs text-muted-foreground flex items-center gap-1 pt-0.5">
                <MapPin className="h-3 w-3 text-muted-foreground" />
                {user.location}
              </p>
            )}
          </div>
        </div>

        {/* Bio / Summary */}
        {user.bio && (
          <div className="mt-4 rounded-xl border border-border/80 bg-secondary/30 p-3.5 text-xs text-foreground/90 leading-relaxed font-sans">
            <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-muted-foreground mb-1 flex items-center gap-1">
              <User className="h-3 w-3 text-muted-foreground" />
              About & Experience
            </p>
            {user.bio}
          </div>
        )}

        {/* Tech Stack & Skills */}
        {user.skills && user.skills.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Code2 className="h-3 w-3 text-muted-foreground" />
              Verified Tech Stack ({user.skills.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {user.skills.map((skill, idx) => (
                <span
                  key={`${skill}-${idx}`}
                  className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono border border-border bg-secondary text-foreground"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Connected Platforms & Resume Link */}
        <div className="mt-5 space-y-2.5 pt-4 border-t border-border">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Resume button */}
            {user.resumeUrl && (
              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-xs"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>View Resume</span>
                <ExternalLink className="h-2.5 w-2.5 opacity-80" />
              </a>
            )}

            {/* GitHub handle */}
            {user.githubUsername && (
              <a
                href={`https://github.com/${user.githubUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium border border-border bg-secondary/80 hover:bg-secondary text-foreground transition-all"
              >
                <GitBranch className="h-3.5 w-3.5 text-muted-foreground" />
                <span>GitHub</span>
                <ExternalLink className="h-2.5 w-2.5 opacity-60" />
              </a>
            )}

            {/* LeetCode handle */}
            {user.leetcodeUsername && (
              <a
                href={`https://leetcode.com/${user.leetcodeUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium border border-border bg-secondary/80 hover:bg-secondary text-foreground transition-all"
              >
                <Code2 className="h-3.5 w-3.5 text-muted-foreground" />
                <span>LeetCode</span>
                <ExternalLink className="h-2.5 w-2.5 opacity-60" />
              </a>
            )}

            {/* Portfolio / Personal Website */}
            {user.website && (
              <a
                href={websiteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border bg-secondary/80 hover:bg-secondary text-foreground transition-all"
              >
                <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                <span>Portfolio</span>
                <ExternalLink className="h-2.5 w-2.5 opacity-60" />
              </a>
            )}
          </div>
        </div>

        {/* Action Bottom Bar */}
        <div className="mt-5 pt-3 border-t border-border flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleConnect}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-xs ${
                isConnected
                  ? "bg-emerald-500 text-white"
                  : "bg-foreground text-background hover:opacity-90"
              }`}
            >
              {isConnected ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Connected</span>
                </>
              ) : (
                <>
                  <Zap className="h-3.5 w-3.5" />
                  <span>Connect</span>
                </>
              )}
            </button>

            {user.email && (
              <a
                href={`mailto:${user.email}?subject=Connecting%20via%20Developer%20Productivity%20Hub`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-border bg-secondary hover:bg-secondary/80 text-foreground transition-all"
              >
                <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                <span>Send Email</span>
              </a>
            )}
          </div>

          <button
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-medium border border-border bg-secondary hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all cursor-pointer"
            title="Share or copy developer profile"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-emerald-500">Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                <span>Share Profile</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

