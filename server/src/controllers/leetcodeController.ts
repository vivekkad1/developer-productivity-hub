import { Request, Response } from "express";

interface LeetCodeSubmission {
  difficulty: string;
  count: number;
  submissions: number;
}

// @desc    Get LeetCode stats by username
// @route   GET /api/leetcode/stats/:username
export const getLeetCodeStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username } = req.params;

    if (!username) {
      res.status(400).json({ success: false, message: "Username is required" });
      return;
    }

    let stats: any = null;
    let rawCalendar: Record<string, number> = {};

    // 1. Primary: Official LeetCode GraphQL API
    try {
      const query = `
        query getUserProfile($username: String!) {
          matchedUser(username: $username) {
            username
            submitStats: submitStatsGlobal {
              acSubmissionNum {
                difficulty
                count
                submissions
              }
              totalSubmissionNum {
                difficulty
                count
                submissions
              }
            }
            profile {
              ranking
              reputation
            }
            submissionCalendar
          }
          allQuestionsCount {
            difficulty
            count
          }
        }
      `;

      const response = await fetch("https://leetcode.com/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Referer": "https://leetcode.com",
        },
        body: JSON.stringify({ query, variables: { username } }),
      });

      if (response.ok) {
        const json: any = await response.json();
        const matchedUser = json?.data?.matchedUser;

        if (matchedUser) {
          const ac = matchedUser.submitStats?.acSubmissionNum || [];
          const total = matchedUser.submitStats?.totalSubmissionNum || [];
          const allAc = ac.find((x: any) => x.difficulty === "All")?.count || 0;
          const easyAc = ac.find((x: any) => x.difficulty === "Easy")?.count || 0;
          const medAc = ac.find((x: any) => x.difficulty === "Medium")?.count || 0;
          const hardAc = ac.find((x: any) => x.difficulty === "Hard")?.count || 0;

          const allTotalSub = total.find((x: any) => x.difficulty === "All")?.submissions || 1;
          const allAcSub = ac.find((x: any) => x.difficulty === "All")?.submissions || 0;
          const acceptanceRate = Number(((allAcSub / allTotalSub) * 100).toFixed(2));

          const allQ = json.data?.allQuestionsCount || [];
          const totalQuestions = allQ.find((x: any) => x.difficulty === "All")?.count || 3200;
          const totalEasy = allQ.find((x: any) => x.difficulty === "Easy")?.count || 850;
          const totalMedium = allQ.find((x: any) => x.difficulty === "Medium")?.count || 1750;
          const totalHard = allQ.find((x: any) => x.difficulty === "Hard")?.count || 750;

          if (typeof matchedUser.submissionCalendar === "string") {
            try {
              rawCalendar = JSON.parse(matchedUser.submissionCalendar || "{}");
            } catch {
              rawCalendar = {};
            }
          } else if (typeof matchedUser.submissionCalendar === "object" && matchedUser.submissionCalendar !== null) {
            rawCalendar = matchedUser.submissionCalendar;
          }

          stats = {
            status: "success",
            message: "retrieved",
            totalSolved: allAc,
            totalQuestions,
            easySolved: easyAc,
            totalEasy,
            mediumSolved: medAc,
            totalMedium,
            hardSolved: hardAc,
            totalHard,
            acceptanceRate: acceptanceRate || 0,
            ranking: matchedUser.profile?.ranking || 0,
            contributionPoints: matchedUser.profile?.reputation || 0,
            reputation: matchedUser.profile?.reputation || 0,
          };
        }
      }
    } catch (gqlErr) {
      console.warn("LeetCode GraphQL error, falling back to Alfa API:", gqlErr);
    }

    // 2. Fallback: alfa-leetcode-api onrender
    if (!stats) {
      const response = await fetch(`https://alfa-leetcode-api.onrender.com/${encodeURIComponent(username)}/profile`);
      if (!response.ok) {
        res.status(response.status).json({ success: false, message: "Failed to fetch LeetCode stats" });
        return;
      }

      const data: any = await response.json();
      if (data.errors || typeof data.totalSolved === "undefined") {
        res.status(404).json({ success: false, message: "LeetCode user not found or has private profile" });
        return;
      }

      const allSubmissions =
        data.totalSubmissions?.find((x: LeetCodeSubmission) => x.difficulty === "All")?.submissions || 1;
      const acSubmissionsList = data.matchedUserStats?.acSubmissionNum || data.acSubmissionNum;
      const allAcSubmissions =
        acSubmissionsList?.find((x: LeetCodeSubmission) => x.difficulty === "All")?.submissions || 0;
      const acceptanceRate = Number(((allAcSubmissions / allSubmissions) * 100).toFixed(2));

      if (typeof data.submissionCalendar === "string") {
        try {
          rawCalendar = JSON.parse(data.submissionCalendar || "{}");
        } catch {
          rawCalendar = {};
        }
      } else if (typeof data.submissionCalendar === "object" && data.submissionCalendar !== null) {
        rawCalendar = data.submissionCalendar;
      }

      stats = {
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
    }

    // 3. Process submissionCalendar into standard contribution heatmap format
    const dayMap: Record<string, number> = {};
    Object.entries(rawCalendar).forEach(([ts, count]) => {
      const dStr = new Date(parseInt(ts) * 1000).toISOString().split("T")[0];
      dayMap[dStr] = (dayMap[dStr] || 0) + (count || 0);
    });

    const contributions: { date: string; count: number; level: number }[] = [];
    const now = new Date();
    let totalSubmissionsYear = 0;
    for (let i = 364; i >= 0; i--) {
      const dt = new Date(now);
      dt.setDate(now.getDate() - i);
      const dStr = dt.toISOString().split("T")[0];
      const count = dayMap[dStr] || 0;
      const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4;
      contributions.push({ date: dStr, count, level });
      totalSubmissionsYear += count;
    }

    let streak = 0;
    for (let i = contributions.length - 1; i >= 0; i--) {
      const c = contributions[i];
      if (c.count > 0) {
        streak++;
      } else if (i === contributions.length - 1) {
        continue;
      } else {
        break;
      }
    }

    let maxStreak = 0;
    let tempStreak = 0;
    let activeDays = 0;
    contributions.forEach((c) => {
      if (c.count > 0) {
        activeDays++;
        tempStreak++;
        if (tempStreak > maxStreak) maxStreak = tempStreak;
      } else {
        tempStreak = 0;
      }
    });

    stats.submissionCalendar = rawCalendar;
    stats.contributions = contributions;
    stats.totalSubmissionsYear = totalSubmissionsYear;
    stats.streak = streak;
    stats.maxStreak = maxStreak;
    stats.activeDays = activeDays;

    res.json({ success: true, data: stats });
  } catch (error: any) {
    console.error("LeetCode Stats Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to fetch LeetCode stats" });
  }
};
