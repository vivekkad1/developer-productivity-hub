"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "../../../components/ui/avatar";
import { userApi, externalApi } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { ContributionsHeatmap } from "@/components/shared/ContributionsHeatmap";
import {
  GitBranch,
  Star,
  BookMarked,
  ExternalLink,
  ArrowRight,
  Settings,
  FolderGit2,
  Calendar,
  MapPin,
  GitFork,
} from "@/components/ui/google-icon";
import { toast } from "sonner";

interface GitHubViewProps {
  initialUsername?: string;
  initialProfile?: any;
  initialRepos?: any[];
  initialContributions?: any;
}

export function GitHubView({
  initialUsername,
  initialProfile,
  initialRepos = [],
  initialContributions = null,
}: GitHubViewProps) {
  const { user: authUser, updateUserLocal } = useAuth();
  const effectiveUsername = initialUsername || authUser?.githubUsername || "";
  const [username, setUsername] = useState(effectiveUsername);
  const [profile, setProfile] = useState<any>(initialProfile);
  const [repos, setRepos] = useState<any[]>(initialRepos);
  const [contributions, setContributions] = useState<any>(initialContributions);
  const [isEditing, setIsEditing] = useState(!effectiveUsername);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const active = initialUsername || authUser?.githubUsername || "";
    if (active) {
      setUsername(active);
      setIsEditing(false);
      if (!profile) {
        externalApi.getGitHubProfile(active).then(setProfile).catch(() => null);
      }
      if (!repos || repos.length === 0) {
        externalApi.getGitHubRepos(active).then(setRepos).catch(() => null);
      }
      if (!contributions) {
        externalApi.getGitHubContributions(active).then(setContributions).catch(() => null);
      }
    }
  }, [initialUsername, authUser?.githubUsername]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    setLoading(true);
    try {
      const [fetchedProfile, fetchedRepos, fetchedContribs] = await Promise.all([
        externalApi.getGitHubProfile(username.trim()),
        externalApi.getGitHubRepos(username.trim()),
        externalApi.getGitHubContributions(username.trim()).catch(() => null),
      ]);

      await userApi.updateIntegrations({ githubUsername: username.trim() });
      updateUserLocal({ githubUsername: username.trim() });

      setProfile(fetchedProfile);
      setRepos(fetchedRepos || []);
      setContributions(fetchedContribs);
      setIsEditing(false);
      toast.success("GitHub profile linked successfully");
    } catch {
      toast.error("Failed to connect GitHub account. Check username.");
    } finally {
      setLoading(false);
    }
  };

  const handleUnlink = async () => {
    setLoading(true);
    try {
      await userApi.updateIntegrations({ githubUsername: "" });
      updateUserLocal({ githubUsername: "" });
      setUsername("");
      setProfile(null);
      setRepos([]);
      setContributions(null);
      setIsEditing(true);
      toast.success("GitHub profile unlinked");
    } catch {
      toast.error("Failed to unlink profile");
    } finally {
      setLoading(false);
    }
  };

  if (isEditing) {
    return (
      <div className="max-w-md mx-auto mt-12 animate-in fade-in duration-200">
        <Card className="rounded-xl border border-border bg-card overflow-hidden shadow-2xl">
          <CardHeader className="pt-5 border-b border-border">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-md bg-secondary border border-border text-foreground">
                <GitBranch className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-base font-bold text-foreground">Connect GitHub</CardTitle>
                <CardDescription className="text-xs mt-0.5 text-muted-foreground">
                  Link your public handle to view your repositories and contributions.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-5 pb-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  GitHub Username
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    github.com/
                  </span>
                  <Input
                    type="text"
                    placeholder="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={loading}
                    className="pl-24 text-xs bg-secondary/40 border-border text-foreground placeholder:text-muted-foreground focus:border-foreground/30"
                    required
                  />
                </div>
              </div>
              <Button
                type="submit"
                className="w-full flex items-center justify-center gap-2 text-xs bg-foreground text-background hover:bg-foreground/90 font-semibold"
                disabled={loading || !username.trim()}
              >
                {loading ? "Connecting..." : "Connect Account"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalStars = repos.reduce((acc, r) => acc + (r.stargazers_count || 0), 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            GitHub
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Repositories and activity for{" "}
            <span className="text-foreground font-semibold">@{username}</span>.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleUnlink}
          disabled={loading}
          className="text-xs flex items-center gap-2 border-border bg-secondary hover:bg-secondary/80 text-foreground"
        >
          <Settings className="h-3.5 w-3.5" />
          Disconnect
        </Button>
      </div>

      {profile && (
        <div className="grid gap-6 md:grid-cols-12 items-start">
          {/* Profile Card */}
          <Card className="md:col-span-4 rounded-xl border border-border bg-card overflow-hidden h-fit md:sticky md:top-4">
            <CardHeader className="text-center pb-3 pt-5">
              <Avatar className="h-18 w-18 mx-auto border border-border ring-2 ring-secondary shadow-md">
                <AvatarImage src={profile.avatar_url} alt={profile.name} />
                <AvatarFallback className="bg-secondary text-foreground">{(profile.name || username).substring(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <CardTitle className="mt-3 text-base font-bold text-foreground">{profile.name || username}</CardTitle>
              <CardDescription className="text-xs font-mono text-muted-foreground">
                @{profile.login}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {profile.bio && (
                <p className="text-xs text-center text-muted-foreground italic px-3 py-2 rounded-lg bg-secondary/50 border border-border">
                  &ldquo;{profile.bio}&rdquo;
                </p>
              )}

              {/* Stat grid */}
              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="p-2 rounded-lg bg-secondary/50 border border-border">
                  <span className="text-base font-bold font-mono text-foreground block">
                    {profile.public_repos}
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground">REPOS</span>
                </div>
                <div className="p-2 rounded-lg bg-secondary/50 border border-border">
                  <span className="text-base font-bold font-mono text-foreground block">
                    {totalStars}
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground">STARS</span>
                </div>
                <div className="p-2 rounded-lg bg-secondary/50 border border-border">
                  <span className="text-base font-bold font-mono text-foreground block">
                    {profile.followers}
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground">FOLLOWERS</span>
                </div>
              </div>

              {/* Metadata rows */}
              <div className="space-y-1.5 pt-2 border-t border-border text-xs font-mono">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <MapPin className="h-3 w-3" /> Location:
                  </span>
                  <span className="text-foreground">{profile.location || "Remote"}</span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <Calendar className="h-3 w-3" /> Joined:
                  </span>
                  <span className="text-foreground">
                    {new Date(profile.created_at).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                    })}
                  </span>
                </div>
              </div>

              <a
                href={profile.html_url}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-secondary hover:bg-secondary/80 border border-border text-foreground text-xs font-mono py-2 transition-all mt-1"
              >
                <span>OPEN IN GITHUB</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </CardContent>
          </Card>

          {/* Repositories Grid */}
          <div className="md:col-span-8 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2">
                <BookMarked className="h-4 w-4 text-muted-foreground" />
                Featured Repositories ({repos.length})
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-border bg-secondary text-muted-foreground">
                SORTED // LAST_PUSHED
              </span>
            </div>

            {repos.length === 0 ? (
              <Card className="rounded-xl border border-border bg-card">
                <CardContent className="py-12 text-center text-xs text-muted-foreground font-mono">
                  NO_PUBLIC_REPOSITORIES_DETECTED
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {repos.map((repo) => (
                  <Card
                    key={repo.id}
                    className="rounded-xl border border-border bg-card flex flex-col justify-between hover:border-foreground/30 transition-all group"
                  >
                    <CardHeader className="p-3.5 pb-2">
                      <div className="flex justify-between items-start gap-2">
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-bold text-xs text-foreground group-hover:text-primary transition-colors flex items-center gap-1.5 break-all"
                        >
                          <FolderGit2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                          <span>{repo.name}</span>
                          <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground" />
                        </a>
                        <span className="font-mono text-[9px] px-1.5 py-0.2 rounded border border-border bg-secondary text-muted-foreground shrink-0 uppercase">
                          {repo.private ? "Private" : "Public"}
                        </span>
                      </div>
                      <CardDescription className="line-clamp-2 text-[11px] h-7 mt-1 text-muted-foreground">
                        {repo.description || "No repository description provided."}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="p-3.5 pt-0">
                      <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-border/80 pt-2 mt-1 font-mono">
                        <div className="flex items-center gap-3">
                          {repo.language && (
                            <span className="flex items-center gap-1 text-[11px] text-foreground font-medium">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              {repo.language}
                            </span>
                          )}
                          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                            <Star className="h-3 w-3 text-muted-foreground" />
                            {repo.stargazers_count}
                          </span>
                          {repo.forks_count > 0 && (
                            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                              <GitFork className="h-3 w-3" />
                              {repo.forks_count}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(repo.updated_at).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Contributions Heatmap at bottom */}
      {profile && contributions && (
        <ContributionsHeatmap
          title="GitHub Contributions Calendar"
          subtitle="Real-time synchronized commit graph, streaks, and repository activity."
          icon={GitBranch}
          platform="github"
          username={profile.login || username}
          contributions={contributions.contributions}
          total={contributions.total}
          streak={contributions.streak}
          maxStreak={contributions.maxStreak}
          activeDays={contributions.activeDays}
          unitName="contributions"
        />
      )}
    </div>
  );
}
