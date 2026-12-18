"use client";

import { useState } from "react";
import { useFeedStore } from "../useFeedStore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { 
  Code2, 
  Send, 
  Tag, 
  Flame, 
  Rocket, 
  Target, 
  Zap, 
  X,
  Check
} from "@/components/ui/google-icon";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface FeedComposerProps {
  user: {
    name: string;
    handle: string;
    avatar?: string;
    title?: string;
  };
  composerRef?: React.RefObject<HTMLDivElement | null>;
}

const AVAILABLE_TAGS = ["buildinpublic", "deepwork", "leetcode", "ship", "milestone", "rustlang", "nextjs15"];

export function FeedComposer({ user, composerRef }: FeedComposerProps) {
  const { addPost } = useFeedStore();
  const [content, setContent] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [codeLanguage, setCodeLanguage] = useState("typescript");
  const [codeText, setCodeText] = useState("");
  const [selectedBadge, setSelectedBadge] = useState<{
    type: "streak" | "ship" | "milestone" | "focus";
    label: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      if (selectedTags.length < 3) {
        setSelectedTags([...selectedTags, tag]);
      } else {
        toast.info("Maximum 3 tags per post");
      }
    }
  };

  const handlePost = () => {
    if (!content.trim() && !codeText.trim()) {
      toast.error("Please write something to share!");
      return;
    }

    setIsSubmitting(true);

    try {
      addPost({
        author: {
          name: user.name || "Developer",
          handle: user.handle || "developer",
          avatar: user.avatar || "",
          title: user.title || "Full-Stack Engineer",
          isCurrentUser: true,
        },
        content: content.trim(),
        tags: selectedTags,
        badge: selectedBadge || undefined,
        codeSnippet:
          showCodeInput && codeText.trim()
            ? {
                language: codeLanguage,
                code: codeText.trim(),
              }
            : undefined,
      });

      setContent("");
      setSelectedTags([]);
      setShowCodeInput(false);
      setCodeText("");
      setSelectedBadge(null);
      toast.success("Update shared to Developer Community!");
    } catch {
      toast.error("Failed to post update");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      ref={composerRef as any}
      className="rounded-xl border border-border bg-card p-4 shadow-sm text-card-foreground transition-all duration-200"
    >
      <div className="flex gap-3">
        {/* User avatar */}
        <Avatar className="h-10 w-10 border border-border flex-shrink-0">
          <AvatarImage src={user.avatar} alt={user.name} />
          <AvatarFallback className="bg-secondary text-foreground text-xs font-mono font-bold">
            {user.name.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        {/* Input box */}
        <div className="flex-1 space-y-3">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What are you shipping, solving, or learning today? Share a log, milestone, or snippet..."
            rows={3}
            className="w-full resize-none bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none leading-relaxed"
          />

          {/* Code snippet block if toggled */}
          {showCodeInput && (
            <div className="rounded-lg border border-border bg-secondary/40 p-3 space-y-2 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code2 className="h-3.5 w-3.5 text-foreground" />
                  <span className="text-[11px] font-mono text-muted-foreground">Attach Code Snippet</span>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={codeLanguage}
                    onChange={(e) => setCodeLanguage(e.target.value)}
                    className="rounded border border-border bg-background px-2 py-0.5 text-[11px] font-mono text-foreground focus:outline-none"
                  >
                    <option value="typescript">TypeScript</option>
                    <option value="rust">Rust</option>
                    <option value="python">Python</option>
                    <option value="go">Go</option>
                    <option value="sql">SQL</option>
                    <option value="css">CSS</option>
                  </select>
                  <button
                    onClick={() => {
                      setShowCodeInput(false);
                      setCodeText("");
                    }}
                    className="text-muted-foreground hover:text-foreground text-xs"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <textarea
                value={codeText}
                onChange={(e) => setCodeText(e.target.value)}
                placeholder="// Paste or write your code snippet here..."
                rows={4}
                className="w-full font-mono text-xs bg-background/80 rounded p-2.5 border border-border focus:outline-none leading-relaxed"
              />
            </div>
          )}

          {/* Active badge display */}
          {selectedBadge && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-mono">
              <span className="text-foreground">{selectedBadge.label}</span>
              <button
                onClick={() => setSelectedBadge(null)}
                className="text-muted-foreground hover:text-foreground ml-1"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {/* Tag Selector pills */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1 mr-1">
              <Tag className="h-3 w-3" /> Tags:
            </span>
            {AVAILABLE_TAGS.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={cn(
                    "rounded-md px-2 py-0.5 text-[11px] font-mono transition-colors",
                    isSelected
                      ? "bg-foreground text-background font-semibold"
                      : "bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80"
                  )}
                >
                  #{tag}
                </button>
              );
            })}
          </div>

          {/* Actions Bar */}
          <div className="flex items-center justify-between border-t border-border pt-3">
            <div className="flex items-center gap-1.5">
              {/* Toggle Code Snippet */}
              <button
                type="button"
                onClick={() => setShowCodeInput(!showCodeInput)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-mono transition-colors",
                  showCodeInput
                    ? "bg-foreground text-background font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                )}
                title="Attach code snippet"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Code</span>
              </button>

              {/* Quick Badge dropdown / toggles */}
              <button
                type="button"
                onClick={() =>
                  setSelectedBadge({
                    type: "ship",
                    label: "🚀 Shipped Milestone",
                  })
                }
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-mono text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                title="Celebrate a ship"
              >
                <Rocket className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Shipped</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setSelectedBadge({
                    type: "streak",
                    label: "🔥 Daily Ritual Streak",
                  })
                }
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-mono text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                title="Log streak"
              >
                <Flame className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Streak</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setSelectedBadge({
                    type: "focus",
                    label: "⚡ Deep Focus Completed",
                  })
                }
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-mono text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                title="Log focus session"
              >
                <Zap className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Focus</span>
              </button>
            </div>

            {/* Submit Post Button */}
            <Button
              onClick={handlePost}
              disabled={isSubmitting || (!content.trim() && !codeText.trim())}
              size="sm"
              className="text-xs font-mono gap-1.5 bg-foreground text-background hover:bg-foreground/90 font-semibold"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Share Log</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
