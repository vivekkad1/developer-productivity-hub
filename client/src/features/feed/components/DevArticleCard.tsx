"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Clock, ExternalLink, Newspaper, Eye } from "@/components/ui/google-icon";
import { cn } from "@/lib/utils";

export interface DevArticle {
  id: number;
  title: string;
  description: string;
  cover_image: string | null;
  readable_publish_date: string;
  tag_list: string[];
  url: string;
  public_reactions_count: number;
  reading_time_minutes: number;
  page_views_count?: number;
  comments_count: number;
  user: {
    name: string;
    username: string;
    profile_image_90: string;
  };
  organization?: {
    name: string;
    profile_image_90: string;
  };
}

interface DevArticleCardProps {
  article: DevArticle;
  onTagClick?: (tag: string) => void;
  compact?: boolean;
}

export function DevArticleCard({ article, onTagClick, compact = false }: DevArticleCardProps) {
  const [imageError, setImageError] = useState(false);
  const authorName = article.user?.name || article.user?.username || "DEV Author";
  const authorHandle = article.user?.username || "dev";
  const authorAvatar = article.user?.profile_image_90 || "";

  return (
    <article
      className={cn(
        "group rounded-xl border border-border bg-card flex flex-col overflow-hidden",
        "hover:border-foreground/25 hover:-translate-y-[5px] hover:shadow-md transition-all duration-200 shadow-xs text-card-foreground"
      )}
    >
      {/* Cover Image */}
      {article.cover_image && !compact && !imageError && (
        <div className="relative aspect-video w-full overflow-hidden bg-secondary/70 dark:bg-secondary/40 border-b border-border flex items-center justify-center">
          <img
            src={article.cover_image}
            alt={article.title}
            className="object-contain w-full h-full"
            loading="lazy"
            onError={() => setImageError(true)}
          />
          {/* DEV.to badge overlay */}
          <div className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-sm px-2 py-0.5 text-white text-[10px] font-mono">
            <Newspaper className="h-2.5 w-2.5" />
            <span>DEV.to</span>
          </div>
        </div>
      )}

      <div className="flex flex-col flex-1 p-4">
        {/* Tags */}
        {article.tag_list && article.tag_list.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {article.tag_list.slice(0, 3).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onTagClick?.(tag)}
                className="font-mono text-[9px] px-1.5 py-0.5 rounded border border-border bg-secondary text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        {/* Title */}
        <a
          href={article.url}
          target="_blank"
          rel="noreferrer"
          className="font-bold text-sm leading-snug text-foreground line-clamp-2 hover:underline transition-colors mb-1.5"
        >
          {article.title}
        </a>

        {/* Description */}
        {article.description && !compact && (
          <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed mb-3">
            {article.description}
          </p>
        )}

        <div className="flex-1" />

        {/* Footer */}
        <div className="flex flex-col gap-2 border-t border-border pt-2.5 mt-2.5">
          {/* Author row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <Avatar className="h-5 w-5 border border-border flex-shrink-0">
                {authorAvatar ? (
                  <AvatarImage src={authorAvatar} alt={authorName} />
                ) : null}
                <AvatarFallback className="text-[8px] font-mono bg-secondary text-foreground">
                  {authorName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-[11px] font-medium text-foreground truncate">
                {authorName}
              </span>
            </div>
            <span className="text-[10px] font-mono text-muted-foreground flex-shrink-0">
              {article.readable_publish_date}
            </span>
          </div>

          {/* Stats + CTA row */}
          <div className="flex items-center justify-between text-muted-foreground">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-[10px] font-mono">
                <Heart className="h-3 w-3" />
                {article.public_reactions_count}
              </span>
              <span className="flex items-center gap-1 text-[10px] font-mono">
                <Clock className="h-3 w-3" />
                {article.reading_time_minutes}m read
              </span>
              {article.comments_count > 0 && (
                <span className="flex items-center gap-1 text-[10px] font-mono">
                  <span className="text-[10px]">💬</span>
                  {article.comments_count}
                </span>
              )}
            </div>
            <a
              href={article.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-[10px] font-mono text-muted-foreground hover:text-foreground transition-colors font-medium"
            >
              <span>READ</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

