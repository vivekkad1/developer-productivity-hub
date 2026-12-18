"use client";

import { useState } from "react";
import { FeedPost } from "../types";
import { useFeedStore } from "../useFeedStore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { 
  Heart, 
  MessageSquare, 
  Repeat2, 
  Bookmark, 
  Share2, 
  Copy, 
  Check, 
  Flame, 
  Rocket, 
  Target, 
  Zap, 
  Send 
} from "@/components/ui/google-icon";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface FeedPostCardProps {
  post: FeedPost;
  currentUser: {
    name: string;
    handle: string;
    avatar?: string;
  };
  onTagClick?: (tag: string) => void;
}

export function FeedPostCard({ post, currentUser, onTagClick }: FeedPostCardProps) {
  const { toggleLike, toggleRepost, toggleSave, addComment, setSelectedProfileUser } = useFeedStore();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopyCode = () => {
    if (!post.codeSnippet?.code) return;
    navigator.clipboard.writeText(post.codeSnippet.code);
    setCopiedCode(true);
    toast.success("Code snippet copied!");
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(`${window.location.origin}/dashboard#${post.id}`);
      toast.success("Post link copied to clipboard!");
    }
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    addComment(post.id, commentText, {
      name: currentUser.name || "Developer",
      handle: currentUser.handle || "developer",
      avatar: currentUser.avatar || "",
    });

    setCommentText("");
    toast.success("Comment added!");
  };

  const getBadgeIcon = (type: string) => {
    switch (type) {
      case "streak":
        return <Flame className="h-3 w-3 text-amber-500" />;
      case "ship":
        return <Rocket className="h-3 w-3 text-emerald-500" />;
      case "milestone":
        return <Target className="h-3 w-3 text-cyan-500" />;
      case "focus":
        return <Zap className="h-3 w-3 text-indigo-400" />;
      default:
        return null;
    }
  };

  return (
    <article
      id={post.id}
      className="group rounded-xl border border-border bg-card p-5 shadow-xs transition-all duration-200 hover:border-foreground/20 text-card-foreground"
    >
      {/* Header: Author info & badge */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSelectedProfileUser(post.author)}
            className="cursor-pointer transition-transform hover:scale-105 focus:outline-none"
            title={`View ${post.author.name}'s profile & connect`}
          >
            <Avatar className="h-10 w-10 border border-border hover:ring-2 hover:ring-foreground/40 transition-all">
              <AvatarImage src={post.author.avatar} alt={post.author.name} />
              <AvatarFallback className="bg-secondary text-foreground text-xs font-mono font-bold">
                {post.author.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </button>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setSelectedProfileUser(post.author)}
                className="font-semibold text-sm leading-none text-foreground hover:underline cursor-pointer text-left focus:outline-none"
                title={`View ${post.author.name}'s profile`}
              >
                {post.author.name}
              </button>
              {post.author.isCurrentUser && (
                <span className="rounded bg-secondary px-1.5 py-0.2 text-[10px] font-mono text-muted-foreground">
                  You
                </span>
              )}
              <button
                type="button"
                onClick={() => setSelectedProfileUser(post.author)}
                className="text-xs font-mono text-muted-foreground hover:text-foreground cursor-pointer focus:outline-none"
              >
                @{post.author.handle}
              </button>
              <span className="text-muted-foreground text-xs">·</span>
              <span className="text-xs font-mono text-muted-foreground">
                {post.timestamp}
              </span>
            </div>
            {post.author.title && (
              <p className="text-[11px] font-mono text-muted-foreground/80 mt-0.5">
                {post.author.title}
                {post.author.company ? ` @ ${post.author.company}` : ""}
              </p>
            )}
          </div>
        </div>

        {/* Milestone / Ship Badge */}
        {post.badge && (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/80 px-2.5 py-0.5 text-xs font-mono">
            {getBadgeIcon(post.badge.type)}
            <span className="text-foreground text-[11px]">{post.badge.label}</span>
          </div>
        )}
      </div>

      {/* Main post text content */}
      <div className="mt-3 text-sm leading-relaxed text-foreground whitespace-pre-line">
        {post.content}
      </div>

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onTagClick?.(tag)}
              className="text-xs font-mono text-muted-foreground hover:text-foreground hover:underline transition-colors"
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Code Snippet Box */}
      {post.codeSnippet && (
        <div className="mt-3.5 overflow-hidden rounded-lg border border-border bg-secondary/60">
          <div className="flex items-center justify-between border-b border-border bg-secondary/80 px-3 py-1.5 text-xs font-mono text-muted-foreground">
            <span>{post.codeSnippet.language}</span>
            <button
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
            >
              {copiedCode ? (
                <>
                  <Check className="h-3 w-3 text-emerald-500" />
                  <span className="text-[10px]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span className="text-[10px]">Copy code</span>
                </>
              )}
            </button>
          </div>
          <pre className="p-3 text-xs font-mono overflow-x-auto text-foreground/90 leading-relaxed scrollbar-thin">
            <code>{post.codeSnippet.code}</code>
          </pre>
        </div>
      )}

      {/* Social Interactions Bar */}
      <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-muted-foreground">
        {/* Like */}
        <button
          onClick={() => toggleLike(post.id)}
          className={cn(
            "group inline-flex items-center gap-1.5 text-xs font-mono transition-colors",
            post.isLiked ? "text-rose-500 font-medium" : "hover:text-foreground"
          )}
        >
          <Heart
            className={cn(
              "h-4 w-4 transition-transform group-hover:scale-110",
              post.isLiked && "fill-rose-500 text-rose-500 scale-105"
            )}
          />
          <span>{post.likes}</span>
        </button>

        {/* Comment toggle */}
        <button
          onClick={() => setShowComments(!showComments)}
          className="group inline-flex items-center gap-1.5 text-xs font-mono hover:text-foreground transition-colors"
        >
          <MessageSquare className="h-4 w-4 transition-transform group-hover:scale-110" />
          <span>{post.comments.length}</span>
        </button>

        {/* Repost / Boost */}
        <button
          onClick={() => toggleRepost(post.id)}
          className={cn(
            "group inline-flex items-center gap-1.5 text-xs font-mono transition-colors",
            post.isReposted ? "text-emerald-500 font-medium" : "hover:text-foreground"
          )}
        >
          <Repeat2
            className={cn(
              "h-4 w-4 transition-transform group-hover:scale-110",
              post.isReposted && "text-emerald-500 font-bold"
            )}
          />
          <span>{post.reposts}</span>
        </button>

        {/* Bookmark */}
        <button
          onClick={() => toggleSave(post.id)}
          className={cn(
            "group inline-flex items-center gap-1 text-xs font-mono transition-colors",
            post.isSaved ? "text-foreground" : "hover:text-foreground"
          )}
          title="Save post"
        >
          <Bookmark
            className={cn(
              "h-4 w-4 transition-transform group-hover:scale-110",
              post.isSaved && "fill-foreground text-foreground"
            )}
          />
        </button>

        {/* Share */}
        <button
          onClick={handleShare}
          className="group inline-flex items-center gap-1 text-xs font-mono hover:text-foreground transition-colors"
          title="Share link"
        >
          <Share2 className="h-4 w-4 transition-transform group-hover:scale-110" />
        </button>
      </div>

      {/* Expandable Comments Section */}
      {showComments && (
        <div className="mt-4 border-t border-border pt-3 space-y-3 animate-in fade-in duration-150">
          {/* List existing comments */}
          {post.comments.length > 0 ? (
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {post.comments.map((comment) => (
                <div key={comment.id} className="flex gap-2.5 items-start">
                  <button
                    type="button"
                    onClick={() => setSelectedProfileUser(comment.author)}
                    className="cursor-pointer transition-transform hover:scale-105 focus:outline-none mt-0.5 flex-shrink-0"
                    title={`View ${comment.author.name}'s profile`}
                  >
                    <Avatar className="h-6 w-6 border border-border">
                      <AvatarImage src={comment.author.avatar} alt={comment.author.name} />
                      <AvatarFallback className="text-[9px] font-mono">
                        {comment.author.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                  <div className="flex-1 rounded-lg border border-border bg-secondary/40 p-2.5 text-xs">
                    <div className="flex items-center justify-between font-mono text-[11px] mb-1">
                      <button
                        type="button"
                        onClick={() => setSelectedProfileUser(comment.author)}
                        className="font-semibold text-foreground hover:underline cursor-pointer text-left focus:outline-none"
                      >
                        {comment.author.name}
                      </button>
                      <span className="text-muted-foreground text-[10px]">
                        {comment.timestamp}
                      </span>
                    </div>
                    <p className="text-foreground/90 leading-relaxed font-sans">
                      {comment.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs font-mono text-muted-foreground text-center py-1">
              No comments yet. Start the conversation!
            </p>
          )}

          {/* Quick Comment Input */}
          <form onSubmit={handleSendComment} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a reply or celebrate their win..."
              className="flex-1 rounded-md border border-border bg-secondary/50 px-3 py-1.5 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
            />
            <Button
              type="submit"
              size="sm"
              disabled={!commentText.trim()}
              className="h-8 text-xs font-mono gap-1"
            >
              <Send className="h-3 w-3" /> Reply
            </Button>
          </form>
        </div>
      )}
    </article>
  );
}
