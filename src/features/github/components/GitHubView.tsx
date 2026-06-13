"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { updateUserIntegration } from "@/actions/user";
import { GitBranch, Star, BookMarked, ExternalLink, ArrowRight, Settings } from "lucide-react";
import { toast } from "sonner";

interface GitHubViewProps {
  initialUsername?: string;
  initialProfile?: any;
  initialRepos?: any[];
}

export function GitHubView({ initialUsername, initialProfile, initialRepos }: GitHubViewProps) {
  const [username, setUsername] = useState(initialUsername || "");
  const [isPending, startTransition] = useTransition();
  const [isEditing, setIsEditing] = useState(!initialUsername);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    startTransition(async () => {
      const result = await updateUserIntegration({ githubUsername: username.trim() });
      if (result.success) {
        toast.success("GitHub profile linked successfully!");
        setIsEditing(false);
      } else {
        toast.error("Failed to link profile. Try again.");
      }
    });
  };

  const handleUnlink = () => {
    startTransition(async () => {
      const result = await updateUserIntegration({ githubUsername: "" });
      if (result.success) {
        toast.success("GitHub profile unlinked.");
        setUsername("");
        setIsEditing(true);
      } else {
        toast.error("Failed to unlink profile.");
      }
    });
  };

  if (isEditing) {
    return (
      <div className="max-w-md mx-auto mt-12">
        <Card className="border-t-4 border-t-primary shadow-lg animate-in fade-in-50 zoom-in-95 duration-200">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <GitBranch className="h-6 w-6 text-primary" />
              <CardTitle>Link GitHub Account</CardTitle>
            </div>
            <CardDescription>
              Connect your GitHub account to track your repositories, language breakdowns, and activity directly within Developer Productivity Hub.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Input
                  type="text"
                  placeholder="Enter your GitHub username (e.g., torvalds)"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={isPending}
                  required
                  className="w-full"
                />
              </div>
              <Button type="submit" className="w-full flex items-center justify-center gap-2" disabled={isPending}>
                {isPending ? "Connecting..." : "Connect GitHub"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">GitHub Dashboard</h1>
          <p className="text-muted-foreground">
            Track repositories and developer stats for account <span className="font-semibold text-foreground">@{initialUsername}</span>.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleUnlink} disabled={isPending} className="flex items-center gap-2">
          <Settings className="h-4 w-4" />
          Disconnect
        </Button>
      </div>

      {initialProfile && (
        <div className="grid gap-6 md:grid-cols-3">
          {/* Profile Card */}
          <Card className="md:col-span-1 shadow-sm h-fit">
            <CardHeader className="text-center pb-4">
              <Avatar className="h-24 w-24 mx-auto border-2 border-border shadow-sm">
                <AvatarImage src={initialProfile.avatar_url} alt={initialProfile.name} />
                <AvatarFallback>{(initialProfile.name || username).substring(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <CardTitle className="mt-4 text-xl">{initialProfile.name || username}</CardTitle>
              <CardDescription className="text-sm">@{initialProfile.login}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {initialProfile.bio && (
                <p className="text-sm text-center text-muted-foreground italic px-2">
                  {`"${initialProfile.bio}"`}
                </p>
              )}
              
              <div className="border-t pt-4 grid grid-cols-2 gap-4 text-center">
                <div className="flex flex-col items-center">
                  <span className="text-lg font-bold">{initialProfile.public_repos}</span>
                  <span className="text-xs text-muted-foreground">Repositories</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-lg font-bold">{initialProfile.followers}</span>
                  <span className="text-xs text-muted-foreground">Followers</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Location:</span>
                  <span className="font-medium text-foreground">{initialProfile.location || "Not specified"}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Joined:</span>
                  <span className="font-medium text-foreground">
                    {new Date(initialProfile.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}
                  </span>
                </div>
              </div>

              <a 
                href={initialProfile.html_url} 
                target="_blank" 
                rel="noreferrer" 
                className={cn(buttonVariants({ variant: "secondary" }), "w-full text-xs gap-2 mt-4")}
              >
                View on GitHub
                <ExternalLink className="h-3 w-3" />
              </a>
            </CardContent>
          </Card>

          {/* Repositories */}
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-xl font-semibold tracking-tight flex items-center gap-2">
              <BookMarked className="h-5 w-5 text-primary" />
              Recent Repositories
            </h2>
            
            {!initialRepos || initialRepos.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  No repositories found or failed to fetch repositories.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {initialRepos.map((repo) => (
                  <Card key={repo.id} className="flex flex-col justify-between hover:shadow-md transition-shadow group">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start gap-2">
                        <a 
                          href={repo.html_url} 
                          target="_blank" 
                          rel="noreferrer"
                          className="font-semibold text-primary hover:underline flex items-center gap-1 break-all"
                        >
                          {repo.name}
                          <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </a>
                        {repo.private ? (
                          <Badge variant="outline" className="text-xs">Private</Badge>
                        ) : (
                          <Badge variant="secondary" className="text-xs">Public</Badge>
                        )}
                      </div>
                      <CardDescription className="line-clamp-2 text-xs h-8 mt-1">
                        {repo.description || "No description provided."}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0 pb-4 flex items-center justify-between text-xs text-muted-foreground border-t mt-4 pt-3">
                      <div className="flex items-center gap-4">
                        {repo.language && (
                          <span className="flex items-center gap-1.5 font-medium">
                            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                            {repo.language}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />
                          {repo.stargazers_count}
                        </span>
                      </div>
                      <span>Updated {new Date(repo.updated_at).toLocaleDateString()}</span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
