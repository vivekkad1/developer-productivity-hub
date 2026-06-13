"use server";

export async function getGitHubProfile(username: string) {
  if (!username) return null;
  try {
    const res = await fetch(`https://api.github.com/users/${username}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error("Failed to fetch GitHub profile");
    return await res.json();
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function getGitHubRepos(username: string) {
  if (!username) return [];
  try {
    const res = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error("Failed to fetch GitHub repos");
    return await res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}
