"use client";

import { useEffect, useState } from "react";
import { externalApi } from "@/api/client";
import { NewsFeed } from "@/features/news/components/NewsFeed";
import { Loader2 } from "@/components/ui/google-icon";
import { OFFLINE_FALLBACK_ARTICLES } from "@/features/feed/offlineArticles";

export default function NewsPage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadNews() {
      try {
        const data = await externalApi.getArticles();
        if (Array.isArray(data) && data.length > 0) {
          setArticles(data);
        } else {
          setArticles(OFFLINE_FALLBACK_ARTICLES);
        }
      } catch {
        setArticles(OFFLINE_FALLBACK_ARTICLES);
      } finally {
        setLoading(false);
      }
    }
    loadNews();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return <NewsFeed initialArticles={articles} />;
}
