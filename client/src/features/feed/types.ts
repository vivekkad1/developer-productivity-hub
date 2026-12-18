export interface FeedAuthor {
  name: string;
  handle: string;
  avatar: string;
  title?: string;
  company?: string;
  experience?: string;
  location?: string;
  bio?: string;
  skills?: string[];
  resumeUrl?: string;
  githubUsername?: string;
  leetcodeUsername?: string;
  website?: string;
  email?: string;
  isCurrentUser?: boolean;
}

export interface FeedComment {
  id: string;
  author: FeedAuthor;
  content: string;
  timestamp: string;
}

export interface FeedPost {
  id: string;
  author: FeedAuthor;
  content: string;
  timestamp: string;
  tags?: string[];
  codeSnippet?: {
    language: string;
    code: string;
  };
  badge?: {
    type: "streak" | "ship" | "milestone" | "focus";
    label: string;
  };
  likes: number;
  isLiked?: boolean;
  reposts: number;
  isReposted?: boolean;
  isSaved?: boolean;
  comments: FeedComment[];
}

export interface DevStory {
  id: string;
  user: string;
  handle: string;
  avatar: string;
  title: string;
  preview: string;
  tag: string;
  isAdd?: boolean;
  company?: string;
  experience?: string;
  bio?: string;
  skills?: string[];
  resumeUrl?: string;
  githubUsername?: string;
  leetcodeUsername?: string;
}
