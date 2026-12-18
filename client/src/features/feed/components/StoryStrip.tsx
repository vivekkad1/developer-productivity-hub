"use client";

import { useFeedStore } from "../useFeedStore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Plus, Flame, Zap, Rocket, Code2 } from "@/components/ui/google-icon";
import { cn } from "@/lib/utils";

interface StoryStripProps {
  onOpenComposer?: () => void;
}

export function StoryStrip({ onOpenComposer }: StoryStripProps) {
  const { stories, setActiveStory } = useFeedStore();

  const getStoryIcon = (tag: string) => {
    switch (tag.toLowerCase()) {
      case "streak":
        return <Flame className="h-3 w-3 text-white" />;
      case "shipped":
        return <Rocket className="h-3 w-3 text-white" />;
      case "leetcode":
        return <Code2 className="h-3 w-3 text-white" />;
      case "deep work":
        return <Zap className="h-3 w-3 text-white" />;
      default:
        return <Zap className="h-3 w-3 text-white" />;
    }
  };

  return (
    <div className="w-full overflow-x-auto pb-2 scrollbar-none">
      <div className="flex items-center gap-3.5 px-0.5">
        {stories.map((story) => {
          if (story.isAdd) {
            return (
              <button
                key={story.id}
                onClick={onOpenComposer}
                className="group flex flex-col items-center gap-1.5 focus:outline-none transition-transform active:scale-95 flex-shrink-0"
              >
                <div className="relative flex h-15 w-15 items-center justify-center rounded-full border-2 border-dashed border-border bg-secondary hover:border-foreground/60 transition-colors">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-background shadow-md group-hover:scale-105 transition-transform">
                    <Plus className="h-4 w-4" />
                  </div>
                </div>
                <span className="text-[11px] font-mono font-medium text-foreground tracking-tight max-w-[68px] truncate text-center">
                  Share Win
                </span>
              </button>
            );
          }

          return (
            <button
              key={story.id}
              onClick={() => setActiveStory(story)}
              className="group flex flex-col items-center gap-1.5 focus:outline-none transition-transform active:scale-95 flex-shrink-0"
            >
              <div className="relative p-0.5 rounded-full ring-2 ring-foreground/20 hover:ring-foreground transition-all">
                <Avatar className="h-14 w-14 border border-background">
                  <AvatarImage src={story.avatar} alt={story.user} className="object-cover" />
                  <AvatarFallback className="bg-secondary text-foreground text-xs font-mono font-bold">
                    {story.user.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                {/* Tag pill badge */}
                <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-foreground text-background ring-2 ring-background shadow-xs">
                  {getStoryIcon(story.tag)}
                </div>
              </div>
              <span className="text-[11px] font-mono font-medium text-muted-foreground group-hover:text-foreground tracking-tight max-w-[68px] truncate text-center">
                {story.user.split(" ")[0]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
