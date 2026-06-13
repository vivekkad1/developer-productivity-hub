import { getUserProfile } from "@/actions/user";
import { getGitHubProfile, getGitHubRepos } from "@/actions/github";
import { GitHubView } from "@/features/github/components/GitHubView";

export const metadata = {
  title: "GitHub Dashboard - Developer Productivity Hub",
  description: "View your GitHub repositories and development statistics.",
};

export default async function GitHubPage() {
  const profile = await getUserProfile();
  const githubUsername = profile?.githubUsername;

  let gitHubProfileData = null;
  let gitHubReposData = [];

  if (githubUsername) {
    const [profileRes, reposRes] = await Promise.all([
      getGitHubProfile(githubUsername),
      getGitHubRepos(githubUsername),
    ]);
    gitHubProfileData = profileRes;
    gitHubReposData = reposRes;
  }

  return (
    <div className="container py-6 max-w-6xl mx-auto">
      <GitHubView
        initialUsername={githubUsername}
        initialProfile={gitHubProfileData}
        initialRepos={gitHubReposData}
      />
    </div>
  );
}
