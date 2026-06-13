import { getDevToArticles } from "@/actions/news";
import { NewsFeed } from "@/features/news/components/NewsFeed";

export const metadata = {
  title: "Developer News - Developer Productivity Hub",
  description: "Read the latest popular articles from the developer community.",
};

export default async function NewsPage() {
  const articles = await getDevToArticles();

  return (
    <div className="container py-6 max-w-6xl mx-auto">
      <NewsFeed initialArticles={articles} />
    </div>
  );
}
