"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Clock, Search, ExternalLink, Newspaper } from "lucide-react";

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

export function NewsFeed({ initialArticles }: NewsFeedProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredArticles = initialArticles.filter((article) => {
    const query = searchQuery.toLowerCase();
    return (
      article.title.toLowerCase().includes(query) ||
      article.description.toLowerCase().includes(query) ||
      article.tag_list.some((tag) => tag.toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Developer News</h1>
          <p className="text-muted-foreground">
            Stay updated with the latest popular articles from the developer community.
          </p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search articles or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 w-full"
          />
        </div>
      </div>

      {filteredArticles.length === 0 ? (
        <Card className="py-12 text-center text-muted-foreground">
          <CardContent className="flex flex-col items-center justify-center gap-2">
            <Newspaper className="h-8 w-8 text-muted-foreground/50" />
            <p>No articles found matching "{searchQuery}".</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredArticles.map((article) => (
            <Card key={article.id} className="flex flex-col justify-between overflow-hidden hover:shadow-lg transition-shadow group border-border">
              {article.cover_image && (
                <div className="relative aspect-video w-full overflow-hidden bg-muted">
                  <img
                    src={article.cover_image}
                    alt={article.title}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}
              <CardHeader className="pb-2">
                <div className="flex flex-wrap gap-1 mb-2">
                  {article.tag_list.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-[10px] py-0 px-1.5 font-normal">
                      #{tag}
                    </Badge>
                  ))}
                </div>
                <CardTitle className="line-clamp-2 text-base font-semibold leading-snug group-hover:text-primary transition-colors">
                  <a href={article.url} target="_blank" rel="noreferrer" className="flex items-start gap-1">
                    {article.title}
                  </a>
                </CardTitle>
                <CardDescription className="line-clamp-3 text-xs mt-1">
                  {article.description}
                </CardDescription>
              </CardHeader>

              <div className="flex-grow" />

              <CardFooter className="pt-4 border-t flex flex-col gap-3">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center space-x-2">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={article.user.profile_image_90} alt={article.user.name} />
                      <AvatarFallback>{article.user.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <span className="text-xs font-medium text-foreground line-clamp-1">{article.user.name}</span>
                  </div>
                  <span className="text-[11px] text-muted-foreground">{article.readable_publish_date}</span>
                </div>

                <div className="flex items-center justify-between w-full text-xs text-muted-foreground">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Heart className="h-3.5 w-3.5 text-red-500 fill-red-500/10" />
                      {article.public_reactions_count}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {article.reading_time_minutes} min
                    </span>
                  </div>
                  <a 
                    href={article.url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-xs text-primary font-medium hover:underline flex items-center gap-1"
                  >
                    Read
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
