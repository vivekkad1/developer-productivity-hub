"use client";

import { useEffect, useState } from "react";
import { userApi, externalApi } from "@/api/client";
import { GitHubView } from "@/features/github/components/GitHubView";
import { useAuth } from "@/context/AuthContext";
import { Loader2 } from "@/components/ui/google-icon";

export default function GitHubPage() {
  const { user: authUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState<string | undefined>(authUser?.githubUsername);
  const [profile, setProfile] = useState<any>(null);
  const [repos, setRepos] = useState<any[]>([]);
  const [contributions, setContributions] = useState<any>(null);

  useEffect(() => {
    async function loadGitHubData() {
      try {
        const userRes = await userApi.getProfile();
        const ghUser = userRes?.user?.githubUsername || authUser?.githubUsername;
        setUsername(ghUser);

        if (ghUser) {
          const [prof, repoList, contribs] = await Promise.all([
            externalApi.getGitHubProfile(ghUser).catch(() => null),
            externalApi.getGitHubRepos(ghUser).catch(() => []),
            externalApi.getGitHubContributions(ghUser).catch(() => null),
          ]);
          setProfile(prof);
          setRepos(repoList || []);
          setContributions(contribs);
        }
      } catch (err) {
        console.error("Failed to load GitHub data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadGitHubData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <GitHubView
        initialUsername={username}
        initialProfile={profile}
        initialRepos={repos}
        initialContributions={contributions}
      />
    </div>
  );
}
