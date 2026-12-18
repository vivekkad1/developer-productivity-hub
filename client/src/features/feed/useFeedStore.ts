"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { FeedPost, DevStory, FeedComment, FeedAuthor } from "./types";

const INITIAL_STORIES: DevStory[] = [
  {
    id: "add-story",
    user: "Your Story",
    handle: "you",
    avatar: "",
    title: "+ Share Daily Win",
    preview: "Share what you shipped or learned today with the builder community!",
    tag: "Share Win",
    isAdd: true,
  },
];

const INITIAL_POSTS: FeedPost[] = [
  {
    id: "post-seed-1",
    author: {
      name: "Elena Rostova",
      handle: "elena_codes",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
      title: "Senior Systems Engineer",
      company: "CloudScale Infra",
      experience: "6+ Years",
      location: "Berlin, Germany (Remote)",
      bio: "Building high-throughput distributed memory caches, Go microservices, and resilient message brokers.",
      skills: ["Go", "Redis", "Distributed Systems", "Docker", "Kubernetes", "Kafka", "Linux"],
      resumeUrl: "https://raw.githubusercontent.com/octocat/Spoon-Knife/main/resume.pdf",
      githubUsername: "elena-rostova",
      leetcodeUsername: "elena_sys",
      website: "https://github.com",
      email: "elena.rostova@cloudscale.io",
    },
    content: "Shipped our distributed cache cluster with Redis 7 and Go today. P99 latency dropped from 140ms down to 8.2ms under 15k QPS synthetic load. Clean metrics give me peace of mind.",
    timestamp: "2 hours ago",
    tags: ["architecture", "redis", "ship", "golang"],
    badge: {
      type: "ship",
      label: "Shipped v2.4",
    },
    likes: 42,
    reposts: 11,
    comments: [
      {
        id: "c-1",
        author: {
          name: "Marcus Vance",
          handle: "marcus_v",
          avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
          title: "Algorithm Specialist & Staff SWE",
          company: "Nexus AI",
          experience: "8+ Years",
          location: "Seattle, WA",
          bio: "Competitive programmer, staff infrastructure engineer, and graph database fanatic.",
          skills: ["TypeScript", "C++", "Python", "Algorithms", "System Design", "PostgreSQL"],
          resumeUrl: "https://raw.githubusercontent.com/octocat/Spoon-Knife/main/resume.pdf",
          githubUsername: "marcus-vance",
          leetcodeUsername: "tourist",
        },
        content: "Huge latency improvement! Did you run cluster-mode or sentinel replication?",
        timestamp: "1h ago",
      },
    ],
  },
  {
    id: "post-seed-2",
    author: {
      name: "Marcus Vance",
      handle: "marcus_v",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
      title: "Algorithm Specialist & Staff SWE",
      company: "Nexus AI",
      experience: "8+ Years",
      location: "Seattle, WA",
      bio: "Competitive programmer, staff infrastructure engineer, and graph database fanatic.",
      skills: ["TypeScript", "C++", "Python", "Algorithms", "System Design", "PostgreSQL"],
      resumeUrl: "https://raw.githubusercontent.com/octocat/Spoon-Knife/main/resume.pdf",
      githubUsername: "marcus-vance",
      leetcodeUsername: "tourist",
      website: "https://github.com",
      email: "marcus.v@nexusai.dev",
    },
    content: "Solved LeetCode 42 (Trapping Rain Water) in O(n) time and O(1) auxiliary space using monotonic pointers. The two-pointer approach is so much cleaner than computing prefix max arrays.",
    timestamp: "4 hours ago",
    tags: ["leetcode", "algorithms", "typescript"],
    codeSnippet: {
      language: "typescript",
      code: "function trap(height: number[]): number {\n  let left = 0, right = height.length - 1;\n  let maxLeft = 0, maxRight = 0, water = 0;\n  while (left < right) {\n    if (height[left] <= height[right]) {\n      height[left] >= maxLeft ? (maxLeft = height[left]) : (water += maxLeft - height[left]);\n      left++;\n    } else {\n      height[right] >= maxRight ? (maxRight = height[right]) : (water += maxRight - height[right]);\n      right--;\n    }\n  }\n  return water;\n}",
    },
    badge: {
      type: "milestone",
      label: "Hard Problem Solved",
    },
    likes: 67,
    reposts: 19,
    comments: [],
  },
  {
    id: "post-seed-3",
    author: {
      name: "Alex Chen",
      handle: "alex_dev",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80",
      title: "Full-Stack Builder",
      company: "IndieForge",
      experience: "4+ Years",
      location: "Austin, TX",
      bio: "Building developer productivity tools in public. Passionate about compounding small daily habits.",
      skills: ["Next.js", "React", "TypeScript", "Node.js", "TailwindCSS", "Prisma"],
      resumeUrl: "https://raw.githubusercontent.com/octocat/Spoon-Knife/main/resume.pdf",
      githubUsername: "alex-chen",
      leetcodeUsername: "alex_algorithms",
      website: "https://github.com",
      email: "alex@indieforge.tech",
    },
    content: "Day 30 on DevHub streak! Compounding 45 minutes of deep focus daily without context switching has outperformed my old 12-hour weekend coding marathons completely.",
    timestamp: "6 hours ago",
    tags: ["buildinpublic", "deepwork", "streak"],
    badge: {
      type: "streak",
      label: "30-Day Streak 🔥",
    },
    likes: 89,
    reposts: 24,
    comments: [],
  },
  {
    id: "post-seed-4",
    author: {
      name: "Sophia Zhang",
      handle: "sophia_z",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80",
      title: "Frontend Architect",
      company: "Starlight UI Labs",
      experience: "7+ Years",
      location: "San Francisco, CA",
      bio: "Design systems fanatic, web performance researcher, and reactive state architect.",
      skills: ["React 19", "Next.js", "TypeScript", "TailwindCSS", "Performance", "WebAssembly"],
      resumeUrl: "https://raw.githubusercontent.com/octocat/Spoon-Knife/main/resume.pdf",
      githubUsername: "sophia-zhang",
      leetcodeUsername: "sophia_codes",
      website: "https://github.com",
      email: "sophia@starlightui.design",
    },
    content: "Refactored client state to modern isolated Zustand stores with selector memos. Bundle size decreased by 32% and re-renders dropped to virtually zero across navigation.",
    timestamp: "8 hours ago",
    tags: ["nextjs15", "react", "milestone"],
    badge: {
      type: "milestone",
      label: "Perf Optimization",
    },
    likes: 53,
    reposts: 8,
    comments: [],
  },
];

interface FeedState {
  posts: FeedPost[];
  stories: DevStory[];
  filterTag: string | null;
  activeTab: "for-you" | "my-logs" | "milestones" | "code";
  activeStory: DevStory | null;
  selectedProfileUser: FeedAuthor | null;
  connectedUserIds: string[];
  
  setFilterTag: (tag: string | null) => void;
  setActiveTab: (tab: "for-you" | "my-logs" | "milestones" | "code") => void;
  setActiveStory: (story: DevStory | null) => void;
  setSelectedProfileUser: (user: FeedAuthor | null) => void;
  setConnectedUserIds: (ids: string[]) => void;
  toggleConnectUser: (userIdOrHandle: string) => boolean;
  isUserConnected: (userIdOrHandle?: string) => boolean;
  addPost: (newPost: Omit<FeedPost, "id" | "likes" | "reposts" | "comments" | "timestamp">) => void;
  toggleLike: (postId: string) => void;
  toggleSave: (postId: string) => void;
  toggleRepost: (postId: string) => void;
  addStory: (story: Omit<DevStory, "id">) => void;
  addComment: (postId: string, comment: string, user: { name: string; handle: string; avatar: string }) => void;
  shufflePosts: () => void;
}

export const useFeedStore = create<FeedState>()(
  persist(
    (set, get) => ({
      posts: INITIAL_POSTS,
      stories: INITIAL_STORIES,
      filterTag: null,
      activeTab: "for-you",
      activeStory: null,
      selectedProfileUser: null,
      connectedUserIds: [],

      setFilterTag: (tag) => set({ filterTag: tag }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      setActiveStory: (story) => set({ activeStory: story }),
      setSelectedProfileUser: (user) => set({ selectedProfileUser: user }),

      setConnectedUserIds: (ids) => set({ connectedUserIds: ids }),

      toggleConnectUser: (userIdOrHandle: string) => {
        if (!userIdOrHandle) return false;
        const normalized = userIdOrHandle.toLowerCase().trim();
        const current = get().connectedUserIds || [];
        const exists = current.includes(normalized);
        const next = exists ? current.filter((id) => id !== normalized) : [...current, normalized];
        set({ connectedUserIds: next });
        return !exists;
      },

      isUserConnected: (userIdOrHandle?: string) => {
        if (!userIdOrHandle) return false;
        const normalized = userIdOrHandle.toLowerCase().trim();
        return (get().connectedUserIds || []).includes(normalized);
      },

      addStory: (storyData) => {
        const newStory: DevStory = {
          ...storyData,
          id: `story-${Date.now()}`,
        };
        // Keep the "+ Share Daily Win" as first button, prepend new stories after it
        set({
          stories: [get().stories[0], newStory, ...get().stories.slice(1)],
        });
      },

      addPost: (postData) => {
        const newPost: FeedPost = {
          ...postData,
          id: `post-${Date.now()}`,
          timestamp: "Just now",
          likes: 0,
          isLiked: false,
          reposts: 0,
          isReposted: false,
          isSaved: false,
          comments: [],
        };
        set({ posts: [newPost, ...get().posts] });
      },

      toggleLike: (postId) => {
        set({
          posts: get().posts.map((p) => {
            if (p.id === postId) {
              const isLiked = !p.isLiked;
              return {
                ...p,
                isLiked,
                likes: isLiked ? p.likes + 1 : Math.max(0, p.likes - 1),
              };
            }
            return p;
          }),
        });
      },

      toggleSave: (postId) => {
        set({
          posts: get().posts.map((p) => {
            if (p.id === postId) {
              return { ...p, isSaved: !p.isSaved };
            }
            return p;
          }),
        });
      },

      toggleRepost: (postId) => {
        set({
          posts: get().posts.map((p) => {
            if (p.id === postId) {
              const isReposted = !p.isReposted;
              return {
                ...p,
                isReposted,
                reposts: isReposted ? p.reposts + 1 : Math.max(0, p.reposts - 1),
              };
            }
            return p;
          }),
        });
      },

      addComment: (postId, content, user) => {
        if (!content.trim()) return;
        const newComment: FeedComment = {
          id: `c-${Date.now()}`,
          author: {
            name: user.name,
            handle: user.handle,
            avatar: user.avatar,
          },
          content: content.trim(),
          timestamp: "Just now",
        };

        set({
          posts: get().posts.map((p) => {
            if (p.id === postId) {
              return {
                ...p,
                comments: [...p.comments, newComment],
              };
            }
            return p;
          }),
        });
      },

      shufflePosts: () => {
        const current = [...get().posts];
        for (let i = current.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [current[i], current[j]] = [current[j], current[i]];
        }
        set({ posts: current });
      },
    }),
    {
      name: "devhub-feed-live-storage-v1",
    }
  )
);
