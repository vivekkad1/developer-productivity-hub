"use server";

interface LeetCodeSubmission {
  difficulty: string;
  count: number;
  submissions: number;
}

export async function getLeetCodeStats(username: string) {
  if (!username) return null;
  try {
    const res = await fetch(`https://alfa-leetcode-api.onrender.com/${username}/profile`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error("Failed to fetch LeetCode stats");
    const data = await res.json();
    
    // Check if the API returned errors or missing data (user does not exist)
    if (data.errors || typeof data.totalSolved === "undefined") {
      return null;
    }

    // Calculate acceptance rate
    const allSubmissions = data.totalSubmissions?.find((x: LeetCodeSubmission) => x.difficulty === "All")?.submissions || 1;
    const acSubmissionsList = data.matchedUserStats?.acSubmissionNum || data.acSubmissionNum;
    const allAcSubmissions = acSubmissionsList?.find((x: LeetCodeSubmission) => x.difficulty === "All")?.submissions || 0;
    const acceptanceRate = Number(((allAcSubmissions / allSubmissions) * 100).toFixed(2));

    return {
      status: "success",
      message: "retrieved",
      totalSolved: data.totalSolved,
      totalQuestions: data.totalQuestions,
      easySolved: data.easySolved,
      totalEasy: data.totalEasy,
      mediumSolved: data.mediumSolved,
      totalMedium: data.totalMedium,
      hardSolved: data.hardSolved,
      totalHard: data.totalHard,
      acceptanceRate: acceptanceRate || 0,
      ranking: data.ranking,
      contributionPoints: data.contributionPoint || 0,
      reputation: data.reputation || 0,
    };
  } catch (error) {
    console.error("Failed to fetch LeetCode stats:", error);
    return null;
  }
}
