"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "../../../components/ui/avatar";
import { Heart, Clock, Search, ExternalLink, Newspaper } from "@/components/ui/google-icon";

interface Article {
  id: number;
  title: string;
  description: string;
  cover_image: string;
  readable_publish_date: string;
  tag_list: string[];
  url: string;
  public_reactions_count: number;
  reading_time_minutes: number;
  user: {
    name: string;
    profile_image_90: string;
  };
}

interface NewsFeedProps {
  initialArticles: Article[];
}

export function NewsFeed({ initialArticles = [] }: NewsFeedProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredArticles = initialArticles.filter((article) => {
    const query = searchQuery.toLowerCase();
    return (
      article.title.toLowerCase().includes(query) ||
      article.description?.toLowerCase().includes(query) ||
      article.tag_list?.some((tag) => tag.toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Tech News
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Curated engineering updates, articles, and community releases.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search articles or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 text-xs bg-secondary/40 border-border text-foreground placeholder:text-muted-foreground focus:border-foreground/30"
          />
        </div>
      </div>

      {filteredArticles.length === 0 ? (
        <Card className="py-16 text-center border border-border bg-card text-muted-foreground">
          <CardContent className="flex flex-col items-center justify-center gap-2">
            <div className="h-10 w-10 rounded-lg bg-secondary border border-border flex items-center justify-center text-muted-foreground">
              <Newspaper className="h-5 w-5" />
            </div>
            <p className="font-mono text-xs">
              NO_ARTICLES_FOUND // Query: &ldquo;{searchQuery}&rdquo;
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredArticles.map((article) => (
            <Card
              key={article.id}
              className="rounded-xl border border-border bg-card flex flex-col justify-between overflow-hidden hover:border-foreground/30 hover:-translate-y-[5px] hover:shadow-md transition-all duration-200 group"
            >
              {article.cover_image && (
                <div className="relative aspect-video w-full overflow-hidden bg-secondary/70 dark:bg-secondary/40 border-b border-border flex items-center justify-center">
                  <img
                    src={article.cover_image}
                    alt={article.title}
                    className="object-contain w-full h-full"
                    loading="lazy"
                    onError={(e) => {
                      const parent = e.currentTarget.parentElement;
                      if (parent) parent.style.display = "none";
                    }}
                  />
                </div>
              )}
              <CardHeader className="p-4 pb-2">
                <div className="flex flex-wrap gap-1 mb-2">
                  {article.tag_list?.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="font-mono text-[9px] px-1.5 py-0.2 rounded border border-border bg-secondary text-muted-foreground"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <CardTitle className="line-clamp-2 text-xs font-bold leading-snug text-foreground transition-colors">
                  <a href={article.url} target="_blank" rel="noreferrer">
                    {article.title}
                  </a>
                </CardTitle>
                <CardDescription className="line-clamp-3 text-[11px] mt-1 text-muted-foreground">
                  {article.description}
                </CardDescription>
              </CardHeader>

              <div className="flex-1" />

              <CardFooter className="p-3.5 pt-2.5 border-t border-border flex flex-col gap-2 bg-card">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center space-x-2">
                    <Avatar className="h-5 w-5 border border-border">
                      {article.user?.profile_image_90 ? (
                        <AvatarImage src={article.user.profile_image_90} alt={article.user?.name} />
                      ) : null}
                      <AvatarFallback className="text-[8px] font-mono bg-secondary text-foreground">
                        {article.user?.name ? article.user.name[0].toUpperCase() : "D"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-[11px] font-medium text-foreground line-clamp-1">
                      {article.user?.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground">
                    {article.readable_publish_date}
                  </span>
                </div>

                <div className="flex items-center justify-between w-full text-xs text-muted-foreground font-mono">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Heart className="h-3 w-3 text-muted-foreground" />
                      {article.public_reactions_count}
                    </span>
                    <span className="flex items-center gap-1 text-[10px]">
                      <Clock className="h-3 w-3" />
                      {article.reading_time_minutes}m
                    </span>
                  </div>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-muted-foreground hover:text-foreground font-mono font-medium flex items-center gap-1 transition-colors"
                  >
                    <span>READ</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
