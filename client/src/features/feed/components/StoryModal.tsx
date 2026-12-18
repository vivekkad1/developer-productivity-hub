"use client";

import { useFeedStore } from "../useFeedStore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { X, Zap, Flame, Rocket, Code2, Heart, User } from "@/components/ui/google-icon";
import { Button } from "@/components/ui/button";

export function StoryModal() {
  const { activeStory, setActiveStory, setSelectedProfileUser } = useFeedStore();

  if (!activeStory) return null;

  const handleOpenProfile = () => {
    setSelectedProfileUser({
      name: activeStory.user,
      handle: activeStory.handle,
      avatar: activeStory.avatar,
      title: activeStory.title,
      company: activeStory.company,
      experience: activeStory.experience,
      bio: activeStory.bio || activeStory.preview,
      skills: activeStory.skills,
      resumeUrl: activeStory.resumeUrl,
      githubUsername: activeStory.githubUsername,
      leetcodeUsername: activeStory.leetcodeUsername,
    });
    setActiveStory(null);
  };

  const getTagIcon = (tag: string) => {
    switch (tag.toLowerCase()) {
      case "streak":
        return <Flame className="h-4 w-4 text-white" />;
      case "shipped":
        return <Rocket className="h-4 w-4 text-white" />;
      case "leetcode":
        return <Code2 className="h-4 w-4 text-white" />;
      default:
        return <Zap className="h-4 w-4 text-white" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-2xl text-card-foreground">
        {/* Progress bar line at top */}
        <div className="h-1 w-full rounded-full bg-secondary overflow-hidden mb-4">
          <div className="h-full bg-foreground rounded-full animate-[progress_5s_linear]" />
        </div>

        {/* Header with user info */}
        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={handleOpenProfile}
            className="flex items-center gap-3 cursor-pointer group text-left focus:outline-none"
            title="View developer profile"
          >
            <Avatar className="h-10 w-10 border-2 border-foreground/30 group-hover:ring-2 group-hover:ring-foreground transition-all">
              <AvatarImage src={activeStory.avatar} alt={activeStory.user} />
              <AvatarFallback className="bg-secondary text-foreground text-xs font-mono font-bold">
                {activeStory.user.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-sm leading-none group-hover:underline text-foreground">{activeStory.user}</p>
              <p className="font-mono text-xs text-muted-foreground mt-0.5">@{activeStory.handle}</p>
            </div>
          </button>

          <button
            onClick={() => setActiveStory(null)}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Story Content Card */}
        <div className="rounded-xl border border-border bg-secondary/50 p-6 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-mono font-semibold">
            {getTagIcon(activeStory.tag)}
            <span>{activeStory.tag}</span>
          </div>

          <h3 className="text-xl font-bold tracking-tight text-foreground">
            {activeStory.title}
          </h3>

          <p className="text-sm leading-relaxed text-muted-foreground">
            {activeStory.preview}
          </p>

          <div className="pt-2 text-xs font-mono text-muted-foreground/80 flex items-center justify-between">
            <span>Posted today in Community Hub</span>
            <span className="flex items-center gap-1 text-foreground font-semibold">
              <Zap className="h-3 w-3" /> Active Momentum
            </span>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between gap-3 mt-6 pt-2">
          <Button
            variant="outline"
            className="w-full text-xs font-mono gap-1.5 cursor-pointer"
            onClick={handleOpenProfile}
          >
            <User className="h-3.5 w-3.5" /> View Profile & Connect
          </Button>
          <Button
            className="w-full text-xs font-mono cursor-pointer"
            onClick={() => setActiveStory(null)}
          >
            Close Story
          </Button>
        </div>
      </div>
    </div>
  );
}
