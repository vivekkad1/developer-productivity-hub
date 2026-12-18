"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  tasksApi,
  habitsApi,
  goalsApi,
  userApi,
  externalApi,
  Task,
  Habit,
  Goal,
  UserProfile,
  CommunityMember,
} from "@/api/client";
import { ConsistencyMatrix } from "@/features/dashboard/components/ConsistencyMatrix";
import { ContributionsHeatmap } from "@/components/shared/ContributionsHeatmap";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CommunityDirectoryModal } from "@/features/feed/components/CommunityDirectoryModal";
import { useFeedStore } from "@/features/feed/useFeedStore";
import {
  User,
  Mail,
  CheckCircle2,
  Flame,
  Target,
  Code2,
  GitBranch,
  Calendar,
  ShieldCheck,
  LogOut,
  Loader2,
  Terminal,
  Settings,
  ArrowUpRight,
  Activity,
  Briefcase,
  Building,
  MapPin,
  Globe,
  FileText,
  ExternalLink,
  Share2,
  Check,
  Sliders,
  Sparkles,
  Zap,
  Users,
  UserPlus,
} from "@/components/ui/google-icon";
import Link from "next/link";

export default function ProfilePage() {
  const { user: authUser, logout, updateUserLocal } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [problemsSolved, setProblemsSolved] = useState<number>(0);
  const [githubContribs, setGithubContribs] = useState<any>(null);
  const [leetcodeStats, setLeetcodeStats] = useState<any>(null);
  const [activeMatrixTab, setActiveMatrixTab] = useState<"habits" | "github" | "leetcode">("habits");
  const [loading, setLoading] = useState(true);

  // Settings & Edit Form State
  const [isEditing, setIsEditing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);
  const [viewingPublicUser, setViewingPublicUser] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  // Form Fields for Personal & Career Details
  const [nameInput, setNameInput] = useState("");
  const [jobRoleInput, setJobRoleInput] = useState("");
  const [companyInput, setCompanyInput] = useState("");
  const [experienceInput, setExperienceInput] = useState("");
  const [resumeUrlInput, setResumeUrlInput] = useState("");
  const [bioInput, setBioInput] = useState("");
  const [locationInput, setLocationInput] = useState("");
  const [websiteInput, setWebsiteInput] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [githubInput, setGithubInput] = useState("");
  const [leetcodeInput, setLeetcodeInput] = useState("");
  const [communityMembers, setCommunityMembers] = useState<CommunityMember[]>([]);
  const [showDirectoryModal, setShowDirectoryModal] = useState(false);
  const { isUserConnected, toggleConnectUser } = useFeedStore();

  useEffect(() => {
    async function loadData() {
      try {
        let targetUserParam: string | null = null;
        if (typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          targetUserParam = params.get("user");
        }

        const COMMUNITY_SEEDS: Record<string, UserProfile> = {
          elena_codes: {
            _id: "seed-elena",
            name: "Elena Rostova",
            email: "elena.rostova@cloudscale.io",
            title: "Senior Systems Engineer",
            jobRole: "Senior Systems Engineer",
            company: "CloudScale Infra",
            experience: "6+ Years",
            location: "Berlin, Germany (Remote)",
            bio: "Building high-throughput distributed memory caches, Go microservices, and resilient message brokers.",
            skills: ["Go", "Redis", "Distributed Systems", "Docker", "Kubernetes", "Kafka", "Linux"],
            resumeUrl: "https://raw.githubusercontent.com/octocat/Spoon-Knife/main/resume.pdf",
            githubUsername: "elena-rostova",
            leetcodeUsername: "elena_sys",
            website: "https://github.com",
            image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
          },
          marcus_v: {
            _id: "seed-marcus",
            name: "Marcus Vance",
            email: "marcus.v@nexusai.dev",
            title: "Algorithm Specialist & Staff SWE",
            jobRole: "Algorithm Specialist & Staff SWE",
            company: "Nexus AI",
            experience: "8+ Years",
            location: "Seattle, WA",
            bio: "Competitive programmer, staff infrastructure engineer, and graph database fanatic.",
            skills: ["TypeScript", "C++", "Python", "Algorithms", "System Design", "PostgreSQL"],
            resumeUrl: "https://raw.githubusercontent.com/octocat/Spoon-Knife/main/resume.pdf",
            githubUsername: "marcus-vance",
            leetcodeUsername: "tourist",
            website: "https://github.com",
            image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
          },
          alex_dev: {
            _id: "seed-alex",
            name: "Alex Chen",
            email: "alex@indieforge.tech",
            title: "Full-Stack Builder",
            jobRole: "Full-Stack Builder",
            company: "IndieForge",
            experience: "4+ Years",
            location: "Austin, TX",
            bio: "Building developer productivity tools in public. Passionate about compounding small daily habits.",
            skills: ["Next.js", "React", "TypeScript", "Node.js", "TailwindCSS", "Prisma"],
            resumeUrl: "https://raw.githubusercontent.com/octocat/Spoon-Knife/main/resume.pdf",
            githubUsername: "alex-chen",
            leetcodeUsername: "alex_algorithms",
            website: "https://github.com",
            image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80",
          },
          sophia_z: {
            _id: "seed-sophia",
            name: "Sophia Zhang",
            email: "sophia@starlightui.design",
            title: "Frontend Architect",
            jobRole: "Frontend Architect",
            company: "Starlight UI Labs",
            experience: "7+ Years",
            location: "San Francisco, CA",
            bio: "Design systems fanatic, web performance researcher, and reactive state architect.",
            skills: ["React 19", "Next.js", "TypeScript", "TailwindCSS", "Performance", "WebAssembly"],
            resumeUrl: "https://raw.githubusercontent.com/octocat/Spoon-Knife/main/resume.pdf",
            githubUsername: "sophia-zhang",
            leetcodeUsername: "sophia_codes",
            website: "https://github.com",
            image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80",
          },
        };

        if (targetUserParam && targetUserParam !== authUser?.githubUsername && targetUserParam !== "you") {
          setViewingPublicUser(targetUserParam);

          let publicUser: UserProfile | null = COMMUNITY_SEEDS[targetUserParam] || null;
          if (!publicUser) {
            try {
              const res = await userApi.getPublicProfile(targetUserParam);
              if (res?.user) publicUser = res.user;
            } catch {}
          }

          if (publicUser) {
            setProfile(publicUser);
            if (publicUser.githubUsername) {
              externalApi
                .getGitHubContributions(publicUser.githubUsername)
                .then((res) => setGithubContribs(res))
                .catch(() => null);
            }
            if (publicUser.leetcodeUsername) {
              try {
                const lc = await externalApi.getLeetCodeStats(publicUser.leetcodeUsername);
                setLeetcodeStats(lc);
                setProblemsSolved(lc?.totalSolved || 0);
              } catch {
                setProblemsSolved(0);
              }
            }
            setLoading(false);
            return;
          }
        }

        // Default: Load logged-in user data
        const [profileRes, tasksData, habitsData, goalsData, communityRes] = await Promise.all([
          userApi.getProfile().catch(() => null),
          tasksApi.getTasks().catch(() => []),
          habitsApi.getHabits().catch(() => []),
          goalsApi.getGoals().catch(() => []),
          userApi.getCommunityMembers().catch(() => ({ members: [] })),
        ]);

        const u: UserProfile | null = profileRes?.user || authUser || null;
        setProfile(u);
        setTasks(tasksData || []);
        setHabits(habitsData || []);
        setGoals(goalsData || []);
        if (communityRes?.members) {
          setCommunityMembers(communityRes.members);
        }

        // Hydrate form inputs with user's saved data
        if (u) {
          setNameInput(u.name || "");
          setJobRoleInput(u.jobRole || u.title || "");
          setCompanyInput(u.company || "");
          setExperienceInput(u.experience || "");
          setResumeUrlInput(u.resumeUrl || "");
          setBioInput(u.bio || "");
          setLocationInput(u.location || "");
          setWebsiteInput(u.website || "");
          setSkillsInput(
            Array.isArray(u.skills)
              ? u.skills.join(", ")
              : (u.skills as any) || ""
          );
          setGithubInput(u.githubUsername || "");
          setLeetcodeInput(u.leetcodeUsername || "");
        }

        if (u?.githubUsername) {
          externalApi
            .getGitHubContributions(u.githubUsername)
            .then((res) => setGithubContribs(res))
            .catch(() => null);
        }
        if (u?.leetcodeUsername) {
          try {
            const lc = await externalApi.getLeetCodeStats(u.leetcodeUsername);
            setLeetcodeStats(lc);
            setProblemsSolved(lc?.totalSolved || 0);
          } catch {
            setProblemsSolved(0);
          }
        }
      } catch (err) {
        console.error("Failed to load profile data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [authUser]);

  // Handle saving complete profile & career details
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setSaveSuccessMessage("");

    try {
      const parsedSkills = skillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const updateData = {
        name: nameInput.trim() || profile?.name || "Developer",
        jobRole: jobRoleInput.trim(),
        company: companyInput.trim(),
        experience: experienceInput.trim(),
        resumeUrl: resumeUrlInput.trim(),
        bio: bioInput.trim(),
        location: locationInput.trim(),
        website: websiteInput.trim(),
        skills: parsedSkills,
        githubUsername: githubInput.trim(),
        leetcodeUsername: leetcodeInput.trim(),
      };

      let updatedUser: any = null;
      try {
        const res = await userApi.updateProfile(updateData);
        if (res?.user) {
          updatedUser = res.user;
        }
      } catch (apiErr) {
        console.warn("Backend update error, saving to client state:", apiErr);
      }

      if (!updatedUser) {
        updatedUser = {
          ...(profile || {}),
          ...updateData,
          _id: profile?._id || "local-user",
          email: profile?.email || "",
        };
      }

      setProfile(updatedUser);
      updateUserLocal(updatedUser);

      setSaveSuccessMessage("Professional details & settings updated successfully!");
      setTimeout(() => {
        setSaveSuccessMessage("");
      }, 4500);

      // Refresh contributions if GitHub handle updated
      if (updateData.githubUsername) {
        externalApi
          .getGitHubContributions(updateData.githubUsername)
          .then((contribs) => setGithubContribs(contribs))
          .catch(() => setGithubContribs(null));
      } else {
        setGithubContribs(null);
      }

      // Refresh LeetCode if handle updated
      if (updateData.leetcodeUsername) {
        try {
          const lc = await externalApi.getLeetCodeStats(updateData.leetcodeUsername);
          setLeetcodeStats(lc);
          setProblemsSolved(lc?.totalSolved || 0);
        } catch {
          setLeetcodeStats(null);
          setProblemsSolved(0);
        }
      } else {
        setLeetcodeStats(null);
        setProblemsSolved(0);
      }
    } catch (err) {
      console.error("Failed to update profile settings:", err);
    } finally {
      setIsUpdating(false);
    }
  };

  // Helper to copy profile link
  const handleCopyProfileLink = () => {
    if (typeof window !== "undefined") {
      const url = window.location.href;
      navigator.clipboard.writeText(url).then(() => {
        setLinkCopied(true);
        setTimeout(() => setLinkCopied(false), 2500);
      });
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 flex-col items-center justify-center gap-3">
        <div className="relative flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-foreground" />
          <Terminal className="h-3.5 w-3.5 text-muted-foreground absolute" />
        </div>
        <p className="font-mono text-xs text-muted-foreground animate-pulse">
          LOADING PROFILE & PROGRESS...
        </p>
      </div>
    );
  }

  // Calculate Progress Stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.isCompleted).length;
  const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const totalHabits = habits.length;
  const maxStreak = habits.length > 0 ? Math.max(...habits.map((h) => h.streak || 0)) : 0;

  const totalGoals = goals.length;
  const completedGoals = goals.filter((g) => g.isCompleted).length;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);
  const completedHabitsToday = habits.filter((habit) =>
    habit.completions?.some((compDate) => {
      const d = new Date(compDate);
      return d >= todayStart && d <= todayEnd;
    })
  ).length;

  let productivityScore = 0;
  if (totalTasks + totalHabits > 0) {
    const taskWeight = totalTasks > 0 ? (completedTasks / totalTasks) * 50 : 0;
    const habitWeight = totalHabits > 0 ? (completedHabitsToday / totalHabits) * 50 : 0;

    if (totalTasks === 0) {
      productivityScore = Math.round((completedHabitsToday / totalHabits) * 100);
    } else if (totalHabits === 0) {
      productivityScore = Math.round((completedTasks / totalTasks) * 100);
    } else {
      productivityScore = Math.round(taskWeight + habitWeight);
    }
  }

  // Parse skills list for display
  const displaySkills: string[] = Array.isArray(profile?.skills)
    ? profile.skills
    : typeof profile?.skills === "string"
    ? (profile.skills as string).split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const resumeHref = profile?.resumeUrl
    ? profile.resumeUrl.startsWith("http://") || profile.resumeUrl.startsWith("https://")
      ? profile.resumeUrl
      : `https://${profile.resumeUrl}`
    : "";

  const websiteHref = profile?.website
    ? profile.website.startsWith("http://") || profile.website.startsWith("https://")
      ? profile.website
      : `https://${profile.website}`
    : "";

  const connectedMembers = communityMembers.filter(
    (m) => !m.isCurrentUser && isUserConnected(m._id || m.handle)
  );

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-200 w-full">
      {/* Public Profile View Notification Banner */}
      {viewingPublicUser && (
        <div className="rounded-xl border border-primary/30 bg-primary/10 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono text-foreground">
              Viewing public candidate & developer showcase for <strong>@{viewingPublicUser}</strong>
            </span>
          </div>
          <Link
            href="/profile"
            onClick={() => {
              setViewingPublicUser(null);
              window.history.pushState({}, "", "/profile");
            }}
            className="font-mono text-xs text-primary hover:underline flex items-center gap-1 font-semibold"
          >
            <span>[Return to My Profile & Settings]</span>
          </Link>
        </div>
      )}

      {/* =========================================================================
          1. PUBLIC DEVELOPER IDENTITY & CAREER SHOWCASE HEADER
          (This is what other users see when they click on the user profile)
      ========================================================================= */}
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-xl relative overflow-hidden space-y-6">
        <div className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-foreground/20 to-transparent" />

        {/* Top Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono border border-emerald-500/20 bg-emerald-500/10 text-emerald-500 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Developer Profile
            </span>
            {profile?.experience && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono border border-border bg-secondary text-foreground">
                <Calendar className="h-3 w-3 text-muted-foreground" />
                {profile.experience}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* If viewing another user's profile, show Connect & Email buttons */}
            {viewingPublicUser ? (
              <>
                <button
                  onClick={() => setIsConnected(!isConnected)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-xs ${
                    isConnected
                      ? "bg-emerald-500 text-white"
                      : "bg-foreground text-background hover:opacity-90"
                  }`}
                >
                  {isConnected ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Connected</span>
                    </>
                  ) : (
                    <>
                      <Zap className="h-3.5 w-3.5" />
                      <span>Connect</span>
                    </>
                  )}
                </button>

                {profile?.email && (
                  <a
                    href={`mailto:${profile.email}?subject=Connecting%20via%20Developer%20Productivity%20Hub`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-border bg-secondary hover:bg-secondary/80 text-foreground transition-all"
                  >
                    <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                    <span>Send Email</span>
                  </a>
                )}
              </>
            ) : null}

            {/* Copy Profile Link for Other Users to View */}
            <button
              onClick={handleCopyProfileLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-medium border border-border bg-secondary/80 hover:bg-secondary text-muted-foreground hover:text-foreground transition-all cursor-pointer shadow-xs"
              title="Copy shareable link to this profile"
            >
              {linkCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-emerald-500 font-semibold">Link Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>Share Profile</span>
                </>
              )}
            </button>

            {/* Only show Settings and Logout when viewing own profile */}
            {!viewingPublicUser && (
              <>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-xs ${
                    isEditing
                      ? "bg-foreground text-background"
                      : "border border-border bg-secondary/80 hover:bg-secondary text-foreground"
                  }`}
                >
                  <Settings className="h-3.5 w-3.5" />
                  <span>{isEditing ? "Close Settings" : "Profile Settings"}</span>
                </button>

                <button
                  onClick={() => logout()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Log Out</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* User Identity Details & Resume Card */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5">
            <Avatar className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl border border-border bg-secondary shadow-lg shrink-0">
              {profile?.image ? (
                <AvatarImage src={profile.image} alt={profile?.name || "Developer"} />
              ) : null}
              <AvatarFallback className="bg-secondary text-foreground text-2xl font-bold font-mono">
                {profile?.name ? profile.name[0].toUpperCase() : "D"}
              </AvatarFallback>
            </Avatar>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                  {profile?.name || "Developer"}
                </h1>
              </div>

              {/* Job Role and Company Headline */}
              <div className="flex items-center gap-2 flex-wrap text-sm font-medium text-foreground">
                <span className="inline-flex items-center gap-1.5 text-foreground font-semibold">
                  <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
                  {profile?.jobRole || profile?.title || "Full-Stack Engineer"}
                </span>

                {profile?.company && (
                  <>
                    <span className="text-muted-foreground">•</span>
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Building className="h-3.5 w-3.5 text-muted-foreground" />
                      at <strong className="text-foreground font-medium ml-1">{profile.company}</strong>
                    </span>
                  </>
                )}
              </div>

              {/* Location, Email & External Links Pills */}
              <div className="flex items-center gap-3 flex-wrap text-xs text-muted-foreground pt-1">
                {profile?.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-muted-foreground" />
                    {profile.location}
                  </span>
                )}

                {profile?.email && (
                  <span className="inline-flex items-center gap-1 font-mono">
                    <Mail className="h-3 w-3 text-muted-foreground" />
                    {profile.email}
                  </span>
                )}

                {profile?.website && (
                  <a
                    href={websiteHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-foreground hover:underline transition-colors"
                  >
                    <Globe className="h-3 w-3 text-muted-foreground" />
                    <span>Portfolio</span>
                    <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                  </a>
                )}

                {profile?.githubUsername && (
                  <a
                    href={`https://github.com/${profile.githubUsername}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-foreground hover:underline transition-colors"
                  >
                    <GitBranch className="h-3 w-3 text-muted-foreground" />
                    <span>@{profile.githubUsername}</span>
                    <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                  </a>
                )}

                {profile?.leetcodeUsername && (
                  <a
                    href={`https://leetcode.com/${profile.leetcodeUsername}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-foreground hover:underline transition-colors"
                  >
                    <Code2 className="h-3 w-3 text-muted-foreground" />
                    <span>@{profile.leetcodeUsername}</span>
                    <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Resume View Action Button */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-2.5 shrink-0">
            {profile?.resumeUrl ? (
              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-md cursor-pointer group"
              >
                <FileText className="h-4 w-4" />
                <span>View Full Resume</span>
                <ExternalLink className="h-3 w-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform opacity-80" />
              </a>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium border border-dashed border-border bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground transition-all cursor-pointer"
              >
                <FileText className="h-4 w-4" />
                <span>+ Attach Resume Link</span>
              </button>
            )}
            <p className="text-[11px] font-mono text-muted-foreground">
              {profile?.resumeUrl ? "Public candidate resume attached" : "Add resume link in settings"}
            </p>
          </div>
        </div>

        {/* Bio / About Section */}
        {profile?.bio && (
          <div className="rounded-xl border border-border/80 bg-secondary/30 p-4 text-xs text-foreground/90 leading-relaxed font-sans">
            <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-muted-foreground mb-1 flex items-center gap-1">
              <User className="h-3 w-3 text-muted-foreground" />
              Professional Overview
            </p>
            {profile.bio}
          </div>
        )}

        {/* Skills / Tech Stack Cloud */}
        {displaySkills.length > 0 && (
          <div className="space-y-2 pt-1">
            <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <span>Verified Tech Stack & Expertise</span>
              <span className="text-[10px] opacity-70">({displaySkills.length} skills)</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {displaySkills.map((skill, idx) => (
                <span
                  key={`${skill}-${idx}`}
                  className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-mono border border-border bg-secondary text-foreground hover:border-foreground/40 transition-colors"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          2. PROFILE & CAREER SETTINGS (EDIT DETAILS FOR VIEWERS TO SEE)
      ========================================================================= */}
      {isEditing && (
        <div className="rounded-2xl border-2 border-primary/30 bg-card p-6 sm:p-8 shadow-2xl space-y-6 animate-in slide-in-from-top-4 duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-secondary border border-border">
                <Sliders className="h-4 w-4 text-foreground" />
              </div>
              <div>
                <h2 className="text-base font-bold text-foreground tracking-tight">
                  Professional Profile & Career Settings
                </h2>
                <p className="text-xs text-muted-foreground">
                  Update your job role, company, years of experience, resume link, skills, and details visible to other users.
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsEditing(false)}
              className="text-xs font-mono text-muted-foreground hover:text-foreground self-start sm:self-center transition-colors cursor-pointer"
            >
              [Hide Settings]
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-medium text-foreground mb-1.5 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-muted-foreground" />
                  Full Name
                </label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g. Alex Chen"
                  className="w-full bg-background border border-input rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-all"
                />
              </div>

              {/* Job Role / Title */}
              <div>
                <label className="block text-xs font-medium text-foreground mb-1.5 flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
                  Job Role / Title
                </label>
                <input
                  type="text"
                  value={jobRoleInput}
                  onChange={(e) => setJobRoleInput(e.target.value)}
                  placeholder="e.g. Senior Full-Stack Engineer, Frontend Architect"
                  className="w-full bg-background border border-input rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-all"
                />
              </div>

              {/* Company Name */}
              <div>
                <label className="block text-xs font-medium text-foreground mb-1.5 flex items-center gap-1.5">
                  <Building className="h-3.5 w-3.5 text-muted-foreground" />
                  Company / Organization
                </label>
                <input
                  type="text"
                  value={companyInput}
                  onChange={(e) => setCompanyInput(e.target.value)}
                  placeholder="e.g. HyperScale Labs, Google, Freelance"
                  className="w-full bg-background border border-input rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-all"
                />
              </div>

              {/* Years of Experience */}
              <div>
                <label className="block text-xs font-medium text-foreground mb-1.5 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                  Experience / Seniority
                </label>
                <input
                  type="text"
                  value={experienceInput}
                  onChange={(e) => setExperienceInput(e.target.value)}
                  placeholder="e.g. 5+ Years, Senior Level (6 yrs)"
                  className="w-full bg-background border border-input rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-all"
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-medium text-foreground mb-1.5 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                  Location
                </label>
                <input
                  type="text"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  placeholder="e.g. San Francisco, CA (or Remote)"
                  className="w-full bg-background border border-input rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-all"
                />
              </div>

              {/* Portfolio / Personal Website */}
              <div>
                <label className="block text-xs font-medium text-foreground mb-1.5 flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                  Portfolio / Personal Website URL
                </label>
                <input
                  type="url"
                  value={websiteInput}
                  onChange={(e) => setWebsiteInput(e.target.value)}
                  placeholder="https://alexchen.dev"
                  className="w-full bg-background border border-input rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-all font-mono"
                />
              </div>

              {/* Resume Link */}
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-foreground mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                    Resume / CV Link (Google Drive, Dropbox, Notion, GitHub PDF URL)
                  </span>
                  {resumeUrlInput.trim() && (
                    <a
                      href={
                        resumeUrlInput.startsWith("http://") || resumeUrlInput.startsWith("https://")
                          ? resumeUrlInput
                          : `https://${resumeUrlInput}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-mono text-primary hover:underline flex items-center gap-1"
                    >
                      <span>Test / Open Resume Link</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  )}
                </label>
                <input
                  type="url"
                  value={resumeUrlInput}
                  onChange={(e) => setResumeUrlInput(e.target.value)}
                  placeholder="https://drive.google.com/file/d/.../view or https://myportfolio.com/resume.pdf"
                  className="w-full bg-background border border-input rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-all font-mono"
                />
                <p className="text-[11px] text-muted-foreground mt-1">
                  When other users view your profile, clicking "View Resume" will open this link in a new tab.
                </p>
              </div>

              {/* Skills & Tech Stack */}
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-foreground mb-1.5 flex items-center gap-1.5">
                  <Code2 className="h-3.5 w-3.5 text-muted-foreground" />
                  Skills & Tech Stack (comma separated)
                </label>
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="TypeScript, Next.js, React, Node.js, PostgreSQL, Docker, AWS"
                  className="w-full bg-background border border-input rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-all font-mono"
                />

                {/* Instant Real-Time Preview of Skill Chips */}
                {skillsInput.trim() && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {skillsInput
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .map((skill, idx) => (
                        <span
                          key={`${skill}-${idx}`}
                          className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono border border-border bg-secondary text-foreground"
                        >
                          {skill}
                        </span>
                      ))}
                  </div>
                )}
              </div>

              {/* Professional Bio / About */}
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-foreground mb-1.5 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-muted-foreground" />
                  Professional Bio / About
                </label>
                <textarea
                  rows={3}
                  value={bioInput}
                  onChange={(e) => setBioInput(e.target.value)}
                  placeholder="Share a short summary of your engineering journey, key architectures you've built, or what you're working on..."
                  className="w-full bg-background border border-input rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-all"
                />
              </div>

              {/* Connected GitHub Handle */}
              <div>
                <label className="block text-xs font-medium text-foreground mb-1.5 flex items-center gap-1.5">
                  <GitBranch className="h-3.5 w-3.5 text-muted-foreground" />
                  GitHub Username
                </label>
                <input
                  type="text"
                  value={githubInput}
                  onChange={(e) => setGithubInput(e.target.value)}
                  placeholder="e.g. torvalds"
                  className="w-full bg-background border border-input rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-all font-mono"
                />
              </div>

              {/* Connected LeetCode Handle */}
              <div>
                <label className="block text-xs font-medium text-foreground mb-1.5 flex items-center gap-1.5">
                  <Code2 className="h-3.5 w-3.5 text-muted-foreground" />
                  LeetCode Username
                </label>
                <input
                  type="text"
                  value={leetcodeInput}
                  onChange={(e) => setLeetcodeInput(e.target.value)}
                  placeholder="e.g. neal_wu"
                  className="w-full bg-background border border-input rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-all font-mono"
                />
              </div>
            </div>

            {/* Actions Bar & Inline Status */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-border">
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all disabled:opacity-50 cursor-pointer shadow-md flex items-center gap-2"
                >
                  {isUpdating ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Saving Details...</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Save Profile Settings</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-medium border border-border bg-secondary hover:bg-secondary/80 text-foreground transition-all cursor-pointer"
                >
                  Done
                </button>
              </div>

              {saveSuccessMessage && (
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl animate-in fade-in">
                  <Check className="h-3.5 w-3.5" />
                  <span>{saveSuccessMessage}</span>
                </div>
              )}
            </div>
          </form>
        </div>
      )}

      {/* =========================================================================
          3. HOLISTIC PROGRESS & DASHBOARD HIGHLIGHTS
      ========================================================================= */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-foreground tracking-tight">
            Productivity & Progress Overview
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Your personal engineering metrics, consistency streaks, and completion analytics.
          </p>
        </div>

        {/* 4 Core Metric Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {/* Momentum Score */}
          <div className="rounded-xl border border-border bg-card p-4 transition-all hover:border-foreground/20">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-medium">Momentum</span>
              <Flame className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold text-foreground font-mono">
                {productivityScore}%
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">
                {productivityScore === 0 ? "Clean slate" : "Today's completion score"}
              </p>
            </div>
          </div>

          {/* Tasks Completed */}
          <div className="rounded-xl border border-border bg-card p-4 transition-all hover:border-foreground/20">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-medium">Task Velocity</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold text-foreground font-mono">
                {completedTasks} / {totalTasks}
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">
                {taskCompletionRate}% completion rate
              </p>
            </div>
          </div>

          {/* Habit Streak */}
          <div className="rounded-xl border border-border bg-card p-4 transition-all hover:border-foreground/20">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-medium">Best Habit Streak</span>
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold text-foreground font-mono">
                {maxStreak}d
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">
                {totalHabits} habits configured
              </p>
            </div>
          </div>

          {/* LeetCode Solved */}
          <div className="rounded-xl border border-border bg-card p-4 transition-all hover:border-foreground/20">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-medium">LeetCode Solved</span>
              <Code2 className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold text-foreground font-mono">
                {problemsSolved}
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">
                {profile?.leetcodeUsername ? `@${profile.leetcodeUsername}` : "Unconnected"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          4. CONSISTENCY & CONTRIBUTION HEATMAP MATRICES
      ========================================================================= */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-foreground tracking-tight flex items-center gap-2">
              <span>Developer Contribution Heatmaps</span>
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Visualize your daily consistency streaks across internal rituals, GitHub commits, and LeetCode problem solving.
            </p>
          </div>

          {/* Matrix switcher */}
          <div className="flex items-center bg-secondary/80 border border-border rounded-xl p-1 text-xs font-mono self-start sm:self-center">
            <button
              onClick={() => setActiveMatrixTab("habits")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeMatrixTab === "habits"
                  ? "bg-background text-foreground font-semibold shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              <span>Habits & Tasks</span>
            </button>
            <button
              onClick={() => setActiveMatrixTab("github")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeMatrixTab === "github"
                  ? "bg-background text-foreground font-semibold shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>GitHub</span>
              {profile?.githubUsername ? (
                <span className="text-[10px] opacity-70">(@{profile.githubUsername})</span>
              ) : null}
            </button>
            <button
              onClick={() => setActiveMatrixTab("leetcode")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeMatrixTab === "leetcode"
                  ? "bg-background text-foreground font-semibold shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>LeetCode</span>
              {profile?.leetcodeUsername ? (
                <span className="text-[10px] opacity-70">(@{profile.leetcodeUsername})</span>
              ) : null}
            </button>
          </div>
        </div>

        {/* Tab content */}
        {activeMatrixTab === "habits" && (
          <ConsistencyMatrix tasks={tasks} habits={habits} />
        )}

        {activeMatrixTab === "github" && (
          profile?.githubUsername ? (
            githubContribs ? (
              <ContributionsHeatmap
                title="GitHub Contribution Calendar"
                subtitle="Public commits, repository pushes, and code contribution streaks."
                icon={GitBranch}
                platform="github"
                username={profile.githubUsername}
                contributions={githubContribs.contributions}
                total={githubContribs.total}
                streak={githubContribs.streak}
                maxStreak={githubContribs.maxStreak}
                activeDays={githubContribs.activeDays}
                unitName="contributions"
              />
            ) : (
              <div className="rounded-2xl border border-border bg-card p-8 text-center space-y-2">
                <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                <p className="text-xs font-mono text-muted-foreground">Loading GitHub contributions for @{profile.githubUsername}...</p>
              </div>
            )
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card/60 p-8 text-center space-y-3">
              <GitBranch className="h-8 w-8 mx-auto text-muted-foreground" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">GitHub Not Connected</p>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Connect your GitHub handle above in "Profile Settings" to view your public contribution heatmap and activity streaks.
                </p>
              </div>
              <button
                onClick={() => setIsEditing(true)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium border border-border bg-secondary hover:bg-secondary/80 text-foreground transition-all cursor-pointer"
              >
                Connect GitHub Handle
              </button>
            </div>
          )
        )}

        {activeMatrixTab === "leetcode" && (
          profile?.leetcodeUsername ? (
            leetcodeStats?.contributions ? (
              <ContributionsHeatmap
                title="LeetCode Problem-Solving Matrix"
                subtitle="Daily accepted algorithm solutions and problem-solving consistency."
                icon={Code2}
                platform="leetcode"
                username={profile.leetcodeUsername}
                contributions={leetcodeStats.contributions}
                total={leetcodeStats.totalSubmissionsYear || leetcodeStats.totalSolved || 0}
                streak={leetcodeStats.streak || 0}
                maxStreak={leetcodeStats.maxStreak || 0}
                activeDays={leetcodeStats.activeDays || 0}
                unitName="submissions"
                colorTheme="brand"
              />
            ) : (
              <div className="rounded-2xl border border-border bg-card p-8 text-center space-y-2">
                <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                <p className="text-xs font-mono text-muted-foreground">Loading LeetCode telemetry for @{profile.leetcodeUsername}...</p>
              </div>
            )
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card/60 p-8 text-center space-y-3">
              <Code2 className="h-8 w-8 mx-auto text-muted-foreground" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">LeetCode Not Connected</p>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Connect your LeetCode handle above to track your problem-solving frequency, current solving streaks, and submission calendar.
                </p>
              </div>
              <button
                onClick={() => setIsEditing(true)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium border border-border bg-secondary hover:bg-secondary/80 text-foreground transition-all cursor-pointer"
              >
                Connect LeetCode Handle
              </button>
            </div>
          )
        )}
      </div>

      {/* =========================================================================
          5. ACTIVE ENGINEERING MILESTONES PROGRESS
      ========================================================================= */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-xs font-bold text-foreground tracking-wide uppercase">
              Milestone Progress ({completedGoals}/{totalGoals} Completed)
            </h3>
          </div>
          <Link
            href="/goals"
            className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <span>Manage Goals</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>

        {goals.length === 0 ? (
          <p className="text-xs text-muted-foreground py-3 text-center">
            No milestones configured yet. Add your weekly engineering goals to track completion.
          </p>
        ) : (
          <div className="space-y-3">
            {goals.map((g) => (
              <div key={g._id} className="space-y-1.5 p-3 rounded-xl border border-border bg-secondary/40">
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-semibold ${g.isCompleted ? "line-through text-muted-foreground" : "text-foreground"}`}>
                    {g.title}
                  </span>
                  <span className="font-mono text-muted-foreground">{g.progress}%</span>
                </div>
                <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden border border-border">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-300"
                    style={{ width: `${g.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* =========================================================================
          6. DEVELOPER NETWORK & CONNECTED BUILDERS
      ========================================================================= */}
      {!viewingPublicUser && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <div>
                <h3 className="text-xs font-bold text-foreground tracking-wide uppercase">
                  Developer Network & Connections ({connectedMembers.length} Connected)
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Collaborate, pair program, and share feedback with other developers signed up in the hub.
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowDirectoryModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-secondary hover:bg-foreground hover:text-background text-xs font-mono transition-all cursor-pointer self-start sm:self-center"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Discover Builders ({communityMembers.length})</span>
            </button>
          </div>

          {connectedMembers.length === 0 ? (
            <div className="p-6 text-center rounded-xl border border-dashed border-border bg-secondary/20 space-y-2">
              <Users className="h-6 w-6 mx-auto text-muted-foreground" />
              <p className="text-xs font-medium text-foreground">You haven't connected with any developers yet</p>
              <p className="text-[11px] text-muted-foreground max-w-sm mx-auto">
                Explore the community directory to connect with other engineers, view their resumes, and collaborate.
              </p>
              <button
                onClick={() => setShowDirectoryModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-foreground text-background text-xs font-semibold hover:opacity-90 transition-all cursor-pointer shadow-xs mt-1"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Explore All {communityMembers.length} Registered Builders</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {connectedMembers.map((member) => (
                <div
                  key={member._id || member.handle}
                  className="p-3.5 rounded-xl border border-border bg-secondary/30 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 border border-border shrink-0">
                      {member.avatar ? <AvatarImage src={member.avatar} alt={member.name} /> : null}
                      <AvatarFallback className="text-xs font-mono font-bold bg-secondary text-foreground">
                        {member.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">{member.name}</p>
                      <p className="text-[11px] font-mono text-muted-foreground truncate">@{member.handle}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{member.title || "Full-Stack Engineer"}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-border/60 pt-2 text-xs">
                    <Link
                      href={`/profile?user=${encodeURIComponent(member.handle)}`}
                      className="font-mono text-[11px] text-primary hover:underline flex items-center gap-1"
                    >
                      <span>View Profile</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>

                    {member.email && (
                      <a
                        href={`mailto:${member.email}?subject=Connecting%20via%20Developer%20Productivity%20Hub`}
                        className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                        title="Send Email"
                      >
                        <Mail className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          7. DAILY RITUALS & STREAKS PROGRESS
      ========================================================================= */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-xs font-bold text-foreground tracking-wide uppercase">
              Daily Rituals & Streaks ({completedHabitsToday}/{totalHabits} Done Today)
            </h3>
          </div>
          <Link
            href="/habits"
            className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <span>Manage Habits</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>

        {habits.length === 0 ? (
          <p className="text-xs text-muted-foreground py-3 text-center">
            No habits configured yet. Create daily developer habits like Clean Code, LeetCode, or Reading Docs.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {habits.map((h) => {
              const isDoneToday = h.completions?.some((compDate) => {
                const d = new Date(compDate);
                return d >= todayStart && d <= todayEnd;
              });

              return (
                <div
                  key={h._id}
                  className="flex items-center justify-between p-3 rounded-xl border border-border bg-secondary/30"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`h-4 w-4 rounded-full flex items-center justify-center border text-[9px] ${
                        isDoneToday
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : "border-muted-foreground/40 bg-transparent text-transparent"
                      }`}
                    >
                      ✓
                    </div>
                    <span className="text-xs font-medium text-foreground truncate">
                      {h.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-mono font-bold text-foreground">
                    <Flame className="h-3 w-3 text-foreground" />
                    <span>{h.streak || 0}d</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Community Directory Modal */}
      <CommunityDirectoryModal
        isOpen={showDirectoryModal}
        onClose={() => setShowDirectoryModal(false)}
        members={communityMembers}
      />
    </div>
  );
}
