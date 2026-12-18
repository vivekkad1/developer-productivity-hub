import { Request, Response } from "express";

// @desc    Get GitHub profile by username
// @route   GET /api/github/profile/:username
export const getGitHubProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username } = req.params;

    if (!username) {
      res.status(400).json({ success: false, message: "Username is required" });
      return;
    }

    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers: {
        "User-Agent": "Developer-Productivity-Hub",
      },
    });

    if (!response.ok) {
      res.status(response.status).json({
        success: false,
        message: response.status === 404 ? "GitHub user not found" : "Failed to fetch GitHub profile",
      });
      return;
    }

    const data = await response.json();
    res.json({ success: true, data });
  } catch (error: any) {
    console.error("GitHub Profile Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to fetch GitHub profile" });
  }
};

// @desc    Get GitHub user repositories
// @route   GET /api/github/repos/:username
export const getGitHubRepos = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username } = req.params;

    if (!username) {
      res.status(400).json({ success: false, message: "Username is required" });
      return;
    }

    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=6`,
      {
        headers: {
          "User-Agent": "Developer-Productivity-Hub",
        },
      }
    );

    if (!response.ok) {
      res.status(response.status).json({ success: false, message: "Failed to fetch GitHub repos" });
      return;
    }

    const data = await response.json();
    res.json({ success: true, data });
  } catch (error: any) {
    console.error("GitHub Repos Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to fetch GitHub repos" });
  }
};

// @desc    Get GitHub contributions by username
// @route   GET /api/github/contributions/:username
export const getGitHubContributions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username } = req.params;

    if (!username) {
      res.status(400).json({ success: false, message: "Username is required" });
      return;
    }

    let contributions: { date: string; count: number; level: number }[] = [];
    let total = 0;

    // 1. Try public GitHub contributions service
    try {
      const resp = await fetch(
        `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
        { headers: { "User-Agent": "Developer-Productivity-Hub" } }
      );
      if (resp.ok) {
        const json: any = await resp.json();
        contributions = json.contributions || [];
        total = json.total?.lastYear ?? contributions.reduce((acc: number, c: any) => acc + (c.count || 0), 0);
      }
    } catch (apiErr) {
      console.warn("External contribution API error, falling back to events:", apiErr);
    }

    // 2. Fallback to GitHub public events if external service didn't return list
    if (contributions.length === 0) {
      try {
        const eventsResp = await fetch(
          `https://api.github.com/users/${encodeURIComponent(username)}/events?per_page=100`,
          { headers: { "User-Agent": "Developer-Productivity-Hub" } }
        );
        if (eventsResp.ok) {
          const events = ((await eventsResp.json()) || []) as any[];
          const dayMap: Record<string, number> = {};
          events.forEach((ev) => {
            if (ev.created_at) {
              const d = ev.created_at.split("T")[0];
              const add = ev.type === "PushEvent" ? (ev.payload?.commits?.length || 1) : 1;
              dayMap[d] = (dayMap[d] || 0) + add;
            }
          });

          const now = new Date();
          for (let i = 364; i >= 0; i--) {
            const dt = new Date(now);
            dt.setDate(now.getDate() - i);
            const dStr = dt.toISOString().split("T")[0];
            const count = dayMap[dStr] || 0;
            const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4;
            contributions.push({ date: dStr, count, level });
            total += count;
          }
        }
      } catch (evErr) {
        console.warn("GitHub events fallback error:", evErr);
      }
    }

    // Calculate current streak, max streak, and active days
    let currentStreakCount = 0;
    let activeDays = 0;
    let maxStreak = 0;

    for (let i = contributions.length - 1; i >= 0; i--) {
      const c = contributions[i];
      if (c.count > 0) {
        currentStreakCount++;
      } else if (i === contributions.length - 1) {
        // Today might not have contributions yet, don't break immediately
        continue;
      } else {
        break;
      }
    }

    let tempStreak = 0;
    contributions.forEach((c) => {
      if (c.count > 0) {
        activeDays++;
        tempStreak++;
        if (tempStreak > maxStreak) maxStreak = tempStreak;
      } else {
        tempStreak = 0;
      }
    });

    res.json({
      success: true,
      data: {
        username,
        total,
        streak: currentStreakCount,
        maxStreak,
        activeDays,
        contributions,
      },
    });
  } catch (error: any) {
    console.error("GitHub Contributions Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to fetch GitHub contributions" });
  }
};
