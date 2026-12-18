import { Request, Response } from "express";

// @desc    Get top developer articles from dev.to
// @route   GET /api/news
export const getArticles = async (req: Request, res: Response): Promise<void> => {
  try {
    const perPage = req.query.per_page || "100";
    const page = req.query.page ? `&page=${encodeURIComponent(req.query.page as string)}` : "";
    const tag = req.query.tag ? `&tag=${encodeURIComponent(req.query.tag as string)}` : "";
    const response = await fetch(`https://dev.to/api/articles?per_page=${perPage}${page}${tag}`, {
      headers: {
        "User-Agent": "Developer-Productivity-Hub",
      },
    });

    if (!response.ok) {
      res.status(response.status).json({ success: false, message: "Failed to fetch articles from Dev.to" });
      return;
    }

    const data = await response.json();
    res.json({ success: true, data });
  } catch (error: any) {
    console.error("News Feed Error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to fetch developer news" });
  }
};
