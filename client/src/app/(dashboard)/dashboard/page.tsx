"use client";

import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { tasksApi, habitsApi, goalsApi, userApi, Task, Habit, Goal, UserProfile, CommunityMember } from "@/api/client";
import { useFeedStore } from "@/features/feed/useFeedStore";
import { StoryStrip } from "@/features/feed/components/StoryStrip";
import { StoryModal } from "@/features/feed/components/StoryModal";
import { DeveloperProfileModal } from "@/features/feed/components/DeveloperProfileModal";
import { FeedComposer } from "@/features/feed/components/FeedComposer";
import { FeedPostCard } from "@/features/feed/components/FeedPostCard";
import { MiniProgressBanner } from "@/features/feed/components/MiniProgressBanner";
import { RightSidebarWidget } from "@/features/feed/components/RightSidebarWidget";
import { DevArticleCard, type DevArticle } from "@/features/feed/components/DevArticleCard";
import { OFFLINE_FALLBACK_ARTICLES } from "@/features/feed/offlineArticles";
import {
  Loader2,
  Filter,
  RefreshCw,
  Compass,
  Rocket,
  Code2,
  User,
  Newspaper,
  Search,
} from "@/components/ui/google-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const FEED_CHANNELS = [
  { id: "for-you", label: "Dev Community", icon: Compass },
  { id: "my-logs", label: "My Logs & Wins", icon: User },
  { id: "milestones", label: "Shipped & Wins", icon: Rocket },
  { id: "code", label: "Code & Snippets", icon: Code2 },
];

/**
 * Retrieves and increments the persistent feed batch cursor across reloads.
 * This guarantees the user receives a DIFFERENT set of 100 articles every time
 * they open or refresh the website.
 */
function getNextFeedCursor(): number {
  if (typeof window === "undefined") return 1;
  try {
    const current = parseInt(localStorage.getItem("devhub_feed_batch_cursor") || "0", 10);
    // Cycles through 8 distinct 100-article pages (800 unique developer articles)
    const next = (current % 8) + 1;
    localStorage.setItem("devhub_feed_batch_cursor", next.toString());
    return next;
  } catch {
    return Math.floor(Math.random() * 8) + 1;
  }
}

/**
 * Shuffles/diversifies articles so the top of the feed presents varied topics and authors.
 */
function diversifyFeed(articles: DevArticle[]): DevArticle[] {
  if (!articles || articles.length <= 1) return articles;
  const list = [...articles];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export default function DashboardPage() {
  const { user: authUser } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [communityMembers, setCommunityMembers] = useState<CommunityMember[]>([]);
  const [loading, setLoading] = useState(true);

  // DEV.to articles state — initialize with next fresh batch cursor
  const [devArticles, setDevArticles] = useState<DevArticle[]>([]);
  const [devLoading, setDevLoading] = useState(false);
  const [devError, setDevError] = useState<string | null>(null);
  const [devSearchQuery, setDevSearchQuery] = useState("");
  const [devSelectedTag, setDevSelectedTag] = useState<string | null>(null);
  const [devRefreshing, setDevRefreshing] = useState(false);
  const [devPage, setDevPage] = useState<number>(1);

  const composerRef = useRef<HTMLDivElement>(null);
  const { posts, activeTab, filterTag, setFilterTag, setActiveTab } = useFeedStore();

  // Load user data
  useEffect(() => {
    async function loadData() {
      try {
        const [tasksData, habitsData, goalsData, profileRes, communityRes] = await Promise.all([
          tasksApi.getTasks().catch(() => []),
          habitsApi.getHabits().catch(() => []),
          goalsApi.getGoals().catch(() => []),
          userApi.getProfile().catch(() => null),
          userApi.getCommunityMembers().catch(() => ({ members: [] })),
        ]);

        setTasks(tasksData || []);
        setHabits(habitsData || []);
        setGoals(goalsData || []);
        setUserProfile(profileRes?.user || authUser || null);
        if (communityRes?.members) {
          setCommunityMembers(communityRes.members);
        }
      } catch (err) {
        console.error("Failed to load initial data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [authUser]);

  // Refresh user data across tabs
  async function refreshAllData() {
    setDevRefreshing(true);
    try {
      const [tasksData, habitsData, goalsData, profileRes, communityRes] = await Promise.all([
        tasksApi.getTasks().catch(() => []),
        habitsApi.getHabits().catch(() => []),
        goalsApi.getGoals().catch(() => []),
        userApi.getProfile().catch(() => null),
        userApi.getCommunityMembers().catch(() => ({ members: [] })),
      ]);

      setTasks(tasksData || []);
      setHabits(habitsData || []);
      setGoals(goalsData || []);
      if (profileRes?.user) setUserProfile(profileRes.user);
      if (communityRes?.members) {
        setCommunityMembers(communityRes.members);
      }

      // Refresh community builder logs with varied order
      useFeedStore.getState().shufflePosts();
    } catch (err) {
      console.error("Failed to refresh data:", err);
    } finally {
      setDevRefreshing(false);
    }
  }

  // Load DEV.to articles when on "for-you" tab — always fetch a fresh rotated batch on load/reload
  useEffect(() => {
    if (activeTab === "for-you" && devArticles.length === 0) {
      const initialBatch = getNextFeedCursor();
      setDevPage(initialBatch);
      fetchDevArticles(false, initialBatch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  async function fetchDevArticles(isRefresh = false, pageOverride?: number) {
    if (isRefresh) {
      setDevRefreshing(true);
    } else {
      setDevLoading(true);
    }
    setDevError(null);

    // When refreshing, cycle through pages (1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> 8 -> 1)
    const targetPage = pageOverride ?? (isRefresh ? (devPage % 8) + 1 : devPage);

    try {
      const cacheBust = Date.now();
      const directUrl = `https://dev.to/api/articles?per_page=100&page=${targetPage}&_t=${cacheBust}`;
      let data: DevArticle[] | null = null;

      // Tier 1: Try direct DEV.to API fetch
      try {
        const res = await fetch(directUrl, {
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
        });
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json) && json.length > 0) {
            data = json;
          }
        }
      } catch {
        // Direct fetch failed (e.g. DNS / ERR_NAME_NOT_RESOLVED / offline)
      }

      // Tier 2: Try local server proxy fallback
      if (!data || data.length === 0) {
        try {
          const proxyRes = await fetch(`/api/news?per_page=100&page=${targetPage}`);
          if (proxyRes.ok) {
            const json = await proxyRes.json();
            if (json.success && Array.isArray(json.data) && json.data.length > 0) {
              data = json.data;
            }
          }
        } catch {
          // Proxy failed or backend unreachable
        }
      }

      // Tier 3: Offline cache & curated developer articles fallback
      if (!data || data.length === 0) {
        try {
          const cached = localStorage.getItem("devhub_cached_articles");
          if (cached) {
            const parsed = JSON.parse(cached);
            if (Array.isArray(parsed) && parsed.length > 0) {
              data = parsed;
            }
          }
        } catch {}
      }

      // If still empty (first time offline), use bundled fallback articles
      if (!data || data.length === 0) {
        data = OFFLINE_FALLBACK_ARTICLES;
      }

      // Diversify feed items so the presentation is fresh & engaging every time
      const diversified = diversifyFeed(data);
      setDevArticles(diversified);
      setDevPage(targetPage);

      // Cache successful response in localStorage for offline resilience
      try {
        localStorage.setItem("devhub_cached_articles", JSON.stringify(data.slice(0, 50)));
        localStorage.setItem("devhub_feed_batch_cursor", targetPage.toString());
      } catch {}

      if (isRefresh) {
        setDevSearchQuery("");
        setDevSelectedTag(null);
      }
    } catch {
      // Graceful fallback to offline articles if any unexpected error occurs
      const diversified = diversifyFeed(OFFLINE_FALLBACK_ARTICLES);
      setDevArticles(diversified);
    } finally {
      setDevLoading(false);
      setDevRefreshing(false);
    }
  }

  // ── Initial loading state
  if (loading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center py-12 px-4 text-center animate-in fade-in duration-200">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-foreground" />
          <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">
            Loading Workspace Feed...
          </span>
        </div>
      </div>
    );
  }

  // Stats
  const totalTasks = tasks.length;
  const completedTasksCount = tasks.filter((t) => t.isCompleted).length;
  const bestStreak = habits.length > 0 ? Math.max(...habits.map((h) => h.streak || 0)) : 0;
  const totalHabits = habits.length;
  let momentumScore = 0;
  if (totalTasks + totalHabits > 0) {
    const taskScore = totalTasks > 0 ? (completedTasksCount / totalTasks) * 50 : 0;
    const habitScore = totalHabits > 0 ? (bestStreak > 0 ? 50 : 25) : 0;
    momentumScore = Math.min(100, Math.round(taskScore + habitScore));
  }

  const currentUser = {
    name: userProfile?.name || authUser?.name || "Developer",
    handle: (userProfile?.name || authUser?.name || "dev").toLowerCase().replace(/\s+/g, "_"),
    avatar: userProfile?.image || authUser?.image || "",
    title: userProfile?.title || "Full-Stack Engineer",
  };

  // Filter local community posts
  const filteredPosts = posts.filter((post) => {
    if (filterTag && !post.tags?.includes(filterTag)) return false;
    if (activeTab === "my-logs") {
      return post.author.isCurrentUser || post.author.handle === currentUser.handle;
    }
    if (activeTab === "milestones") {
      return post.badge?.type === "ship" || post.badge?.type === "milestone";
    }
    if (activeTab === "code") {
      return !!post.codeSnippet;
    }
    return true;
  });

  // Filter DEV.to articles by search query + selected tag
  const filteredDevArticles = devArticles.filter((article) => {
    const query = devSearchQuery.toLowerCase();
    const matchesSearch =
      !query ||
      article.title.toLowerCase().includes(query) ||
      article.description?.toLowerCase().includes(query) ||
      article.tag_list?.some((t) => t.toLowerCase().includes(query)) ||
      article.user?.name?.toLowerCase().includes(query);

    const matchesTag =
      !devSelectedTag ||
      article.tag_list?.some((t) => t.toLowerCase() === devSelectedTag.toLowerCase());

    return matchesSearch && matchesTag;
  });

  // Derive trending tags from DEV.to articles (top 8)
  const devTrendingTags = (() => {
    const counts: Record<string, number> = {};
    devArticles.forEach((a) => {
      a.tag_list?.forEach((t) => {
        const clean = t.toLowerCase().trim();
        if (clean) counts[clean] = (counts[clean] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tag, count]) => ({ tag, count }));
  })();

  const handleOpenComposer = () => {
    composerRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="space-y-6 pb-16 animate-in fade-in duration-300 w-full">
      {/* 1. Story & Developer Profile Modals */}
      <StoryModal />
      <DeveloperProfileModal />

      {/* 2. Glanceable Progress Banner */}
      <MiniProgressBanner
        streak={bestStreak}
        completedTasks={completedTasksCount}
        totalTasks={totalTasks}
        momentumScore={momentumScore}
        userName={currentUser.name}
      />

      {/* 3. Main Two-Column Layout (Side-by-side in page flow, no separate scrollbar) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* ── LEFT / MAIN FEED COLUMN (8 cols) ───────────────────── */}
        <div className="lg:col-span-8 space-y-4">

          {/* Feed Channel Pill Tabs + Global Refresh Button */}
          <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-3">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none flex-1">
              {FEED_CHANNELS.map((chan) => {
                const Icon = chan.icon;
                const isActive = activeTab === chan.id;
                return (
                  <button
                    key={chan.id}
                    onClick={() => {
                      setActiveTab(chan.id as any);
                      setFilterTag(null);
                      if (chan.id === "for-you" && devArticles.length === 0) {
                        fetchDevArticles();
                      }
                    }}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-mono transition-colors whitespace-nowrap cursor-pointer",
                      isActive
                        ? "bg-foreground text-background font-semibold shadow-xs"
                        : "bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground border border-border/50"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{chan.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Refresh feed button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (activeTab === "for-you") {
                  fetchDevArticles(true);
                } else {
                  refreshAllData();
                }
              }}
              disabled={devRefreshing || devLoading}
              className="h-8 text-xs font-mono gap-1.5 border-border flex-shrink-0 cursor-pointer hover:border-foreground/40 transition-colors"
              title="Refresh feed to get brand-new articles"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", (devRefreshing || devLoading) && "animate-spin text-foreground")}
              />
              <span>{devRefreshing ? "Refreshing..." : "Refresh Feed"}</span>
            </Button>
          </div>

          {/* ── DEV COMMUNITY TAB ────────────────────────────────── */}
          {activeTab === "for-you" && (
            <div className="space-y-4">
              {/* Sub-header: article count + search */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary border border-border">
                    <Newspaper className="h-3.5 w-3.5 text-foreground" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold font-mono text-foreground uppercase tracking-wide">
                        DEV Community Feed
                      </p>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded border border-border bg-secondary text-muted-foreground">
                        Batch #{devPage}
                      </span>
                    </div>
                    <p className="text-[10px] font-mono text-muted-foreground">
                      via DEV.to · {devArticles.length} articles
                    </p>
                  </div>
                </div>

                {/* Search */}
                <div className="relative w-full sm:w-60">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search articles, tags..."
                    value={devSearchQuery}
                    onChange={(e) => setDevSearchQuery(e.target.value)}
                    className="pl-8 h-8 text-xs bg-secondary/40 border-border placeholder:text-muted-foreground"
                  />
                </div>
              </div>

              {/* Refreshing status banner */}
              {devRefreshing && (
                <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-border bg-secondary/60 font-mono text-[11px] text-muted-foreground animate-in fade-in duration-150">
                  <RefreshCw className="h-3 w-3 animate-spin text-foreground" />
                  <span>Loading fresh batch #{((devPage % 5) + 1)} from DEV Community...</span>
                </div>
              )}

              {/* Tag filter pills */}
              {devTrendingTags.length > 0 && !devLoading && (
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => setDevSelectedTag(null)}
                    className={cn(
                      "rounded-md px-2.5 py-1 text-[10px] font-mono transition-colors border",
                      !devSelectedTag
                        ? "bg-foreground text-background border-foreground font-semibold"
                        : "bg-secondary/60 text-muted-foreground border-border hover:text-foreground hover:border-foreground/30"
                    )}
                  >
                    All
                  </button>
                  {devTrendingTags.map(({ tag, count }) => (
                    <button
                      key={tag}
                      onClick={() => setDevSelectedTag(devSelectedTag === tag ? null : tag)}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-[10px] font-mono transition-colors border flex items-center gap-1",
                        devSelectedTag === tag
                          ? "bg-foreground text-background border-foreground font-semibold"
                          : "bg-secondary/60 text-muted-foreground border-border hover:text-foreground hover:border-foreground/30"
                      )}
                    >
                      <span>#{tag}</span>
                      <span className="opacity-60">{count}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Loading */}
              {devLoading && (
                <div className="flex flex-col items-center justify-center gap-3 py-16 rounded-xl border border-border bg-card">
                  <div className="relative">
                    <Loader2 className="h-7 w-7 animate-spin text-foreground" />
                    <Newspaper className="h-3 w-3 text-muted-foreground absolute inset-0 m-auto" />
                  </div>
                  <div className="text-center space-y-1">
                    <p className="text-xs font-mono text-foreground font-semibold">
                      FETCHING DEV COMMUNITY FEED
                    </p>
                    <p className="text-[10px] font-mono text-muted-foreground">
                      Loading 100 articles from DEV.to...
                    </p>
                  </div>
                </div>
              )}

              {/* Error */}
              {devError && !devLoading && (
                <div className="rounded-xl border border-border bg-card p-8 text-center space-y-3">
                  <div className="h-10 w-10 mx-auto rounded-lg bg-secondary border border-border flex items-center justify-center">
                    <Newspaper className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-foreground">Failed to Load Feed</p>
                    <p className="text-xs text-muted-foreground max-w-xs mx-auto">{devError}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchDevArticles()}
                    className="text-xs font-mono gap-1.5"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Try Again
                  </Button>
                </div>
              )}

              {/* Articles Grid */}
              {!devLoading && !devError && (
                <>
                  {filteredDevArticles.length === 0 ? (
                    <div className="rounded-xl border border-border bg-card p-8 text-center space-y-2">
                      <div className="h-10 w-10 mx-auto rounded-lg bg-secondary border border-border flex items-center justify-center">
                        <Search className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <p className="text-sm font-semibold text-foreground">No Articles Found</p>
                      <p className="text-xs text-muted-foreground font-mono">
                        {devSearchQuery
                          ? `No results for "${devSearchQuery}"`
                          : devSelectedTag
                          ? `No articles tagged #${devSelectedTag}`
                          : "No articles available"}
                      </p>
                      {(devSearchQuery || devSelectedTag) && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setDevSearchQuery("");
                            setDevSelectedTag(null);
                          }}
                          className="text-xs font-mono mt-1"
                        >
                          Clear Filters
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {filteredDevArticles.map((article) => (
                        <DevArticleCard
                          key={article.id}
                          article={article}
                          onTagClick={(tag) => setDevSelectedTag(tag)}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ── COMMUNITY / USER-GENERATED TABS ──────────────────── */}
          {activeTab !== "for-you" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
                <StoryStrip onOpenComposer={handleOpenComposer} />
              </div>

              <FeedComposer user={currentUser} composerRef={composerRef} />

              {filterTag && (
                <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/60 px-3 py-1.5 text-xs font-mono">
                  <div className="flex items-center gap-1.5">
                    <Filter className="h-3.5 w-3.5 text-foreground" />
                    <span>
                      Showing posts tagged <strong>#{filterTag}</strong>
                    </span>
                  </div>
                  <button
                    onClick={() => setFilterTag(null)}
                    className="text-muted-foreground hover:text-foreground underline text-[11px] cursor-pointer"
                  >
                    Clear filter
                  </button>
                </div>
              )}

              <div className="space-y-4">
                {filteredPosts.length > 0 ? (
                  filteredPosts.map((post) => (
                    <FeedPostCard
                      key={post.id}
                      post={post}
                      currentUser={currentUser}
                      onTagClick={(tag) => setFilterTag(tag)}
                    />
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed border-border p-8 text-center bg-card space-y-3">
                    <div className="flex h-10 w-10 mx-auto items-center justify-center rounded-xl bg-secondary border border-border text-foreground">
                      <Compass className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-foreground">
                        {activeTab === "my-logs"
                          ? "No Logs Yet"
                          : activeTab === "milestones"
                          ? "No Milestones Shipped Yet"
                          : "No Code Snippets Yet"}
                      </p>
                      <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                        {activeTab === "my-logs"
                          ? "Share a daily win, progress update, or what you're working on."
                          : activeTab === "milestones"
                          ? "Post a log and attach a 🚀 Shipped badge to celebrate your milestone."
                          : "Post a log and attach a code snippet to share with the community."}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleOpenComposer}
                      className="mt-2 text-xs font-mono gap-1.5"
                    >
                      <span>Write First Log</span>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT BLOCKS COLUMN (4 cols) ───────────────────────────
            No separate section or scroll bar. Sits naturally alongside
            the feed in the grid and scrolls with the page. Once the blocks
            reach their bottom, the feed continues scrolling down.
        ──────────────────────────────────────────────────────────── */}
        <div className="lg:col-span-4 space-y-4">
          <RightSidebarWidget
            tasks={tasks}
            onTasksUpdated={(updated) => setTasks(updated)}
            currentStreak={bestStreak}
            currentUser={currentUser}
            devTrendingTags={activeTab === "for-you" ? devTrendingTags : undefined}
            devSelectedTag={activeTab === "for-you" ? devSelectedTag : undefined}
            onDevTagClick={activeTab === "for-you" ? setDevSelectedTag : undefined}
            communityMembers={communityMembers}
          />
        </div>
      </div>
    </div>
  );
}
