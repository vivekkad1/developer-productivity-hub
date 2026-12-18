"use client";

import Link from "next/link";
import { 
  Terminal, 
  Flame, 
  CheckSquare, 
  Target, 
  BookOpen, 
  Activity, 
  GitBranch, 
  Code2, 
  ArrowRight, 
  User, 
  Clock, 
  Volume2, 
  ChevronRight,
  ShieldCheck,
  Zap
} from "@/components/ui/google-icon";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useAuth } from "@/context/AuthContext";

export default function HomePage() {
  const { user } = useAuth();
  const workspaces = [
    {
      id: "deep-work",
      title: "Deep Work Engine",
      category: "Focus & Flow",
      description: "Structured Pomodoro focus sprints and timed blocks to eliminate distractions and maintain momentum.",
      icon: Flame,
      href: "/dashboard",
      badge: "Focus Engine",
      actionText: "Enter Deep Work",
    },
    {
      id: "tasks",
      title: "Task Queue & Backlog",
      category: "Execution",
      description: "Keyboard-friendly priority queue with instant inline creation, category filters, and satisfying check-offs.",
      icon: CheckSquare,
      href: "/tasks",
      badge: "Linear-Style",
      actionText: "Open Tasks",
    },
    {
      id: "habits",
      title: "Daily Rituals & Streaks",
      category: "Consistency",
      description: "Track daily engineering habits, build unbreakable streak momentum, and turn routines into second nature.",
      icon: Activity,
      href: "/habits",
      badge: "Streak Engine",
      actionText: "Open Rituals",
    },
    {
      id: "goals",
      title: "Engineering Milestones",
      category: "Strategic Goals",
      description: "Set and measure weekly targets, architectural milestones, and personal quarterly shipping goals.",
      icon: Target,
      href: "/goals",
      badge: "Milestones",
      actionText: "Open Goals",
    },
    {
      id: "learning",
      title: "Learning & Tech Roadmaps",
      category: "Skill Acquisition",
      description: "Organize your study topics, tech roadmaps, system design notes, and software engineering reading lists.",
      icon: BookOpen,
      href: "/learning",
      badge: "Curriculum",
      actionText: "Open Learning",
    },
    {
      id: "profile",
      title: "Profile & Progress Analytics",
      category: "Personal Metrics",
      description: "View your personal productivity score, 35-day activity heat matrix, completion velocity, and account integrations.",
      icon: User,
      href: "/profile",
      badge: "Analytics Hub",
      actionText: "View Progress & Profile",
    },
    {
      id: "integrations",
      title: "GitHub & LeetCode Sync",
      category: "Telemetry",
      description: "Direct live sync with your public GitHub repositories, activity events, and LeetCode algorithmic practice statistics.",
      icon: GitBranch,
      href: "/github",
      badge: "Live Telemetry",
      actionText: "Open Integrations",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-foreground selection:text-background transition-colors duration-150">
      {/* Background Subtle Grid */}
      <div className="fixed inset-0 pointer-events-none bg-grid-pattern opacity-30 z-0" />

      {/* 1. Global SaaS Navbar */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md transition-colors duration-150">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-xs shadow-md">
              <Terminal className="h-4 w-4" />
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="font-extrabold text-sm tracking-tight text-foreground">
                DevHub
              </span>
              <span className="text-[10px] text-muted-foreground font-mono leading-none">
                Productivity OS
              </span>
            </div>
          </Link>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-muted-foreground">
            <a href="#workspaces" className="hover:text-foreground transition-colors">
              Workspaces
            </a>
            <a href="#pillars" className="hover:text-foreground transition-colors">
              Philosophy
            </a>
            <a href="#flow" className="hover:text-foreground transition-colors">
              Workflow
            </a>
            <Link href="/news" className="hover:text-foreground transition-colors">
              Tech Radar
            </Link>
          </nav>

          {/* Right Auth / App Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold bg-foreground text-background hover:bg-foreground/90 transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                <span>Dashboard</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login?mode=signin"
                  className="text-xs font-mono font-medium text-muted-foreground hover:text-foreground px-3 py-1.5 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/login?mode=signup"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold bg-foreground text-background hover:bg-foreground/90 transition-all shadow-sm active:scale-95 cursor-pointer"
                >
                  <span>Sign Up</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-12 sm:py-20 overflow-hidden z-10">
        <div className="w-full max-w-4xl mx-auto text-center space-y-5 sm:space-y-6">
          {/* Pill announcement badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] sm:text-xs font-medium border border-border bg-secondary/60 text-secondary-foreground shadow-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            <span>DevHub v2.0 • The Developer Productivity Engine</span>
          </div>

          {/* Main Title */}
          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold sm:font-extrabold tracking-tight text-foreground leading-[1.15]">
            Design your workday. <br />
            <span className="text-muted-foreground font-semibold sm:font-bold">
              Code in unbroken flow.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="max-w-xl mx-auto text-xs sm:text-sm md:text-base text-muted-foreground leading-relaxed">
            An all-in-one developer workspace designed to streamline execution. Manage tasks, build daily engineering routines, sync GitHub & LeetCode telemetry, and measure progress in your personal profile.
          </p>

          {/* Dual CTAs */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="#workspaces"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <span>Choose Your Workspace</span>
              <ChevronRight className="h-4 w-4" />
            </a>
            <Link
              href={user ? "/dashboard" : "/login?mode=signin"}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-medium border border-border bg-card hover:bg-muted text-foreground transition-all cursor-pointer shadow-xs"
            >
              <span>{user ? "Open Dashboard" : "Sign In to Workspace"}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Interactive Workspace Field Selector (Choose Required Fields) */}
      <section id="workspaces" className="py-16 sm:py-24 border-t border-border relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground mb-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <span>MODULAR WORKSPACES</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Choose your required field.
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              No forced dashboard clutter. Jump straight into the tools you need today, or review your aggregated progress in your profile.
            </p>
          </div>

          {/* Grid of Workspaces */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {workspaces.map((ws) => (
              <div
                key={ws.id}
                className="group relative rounded-2xl border border-border bg-card p-6 flex flex-col justify-between hover:border-foreground/30 transition-all hover:shadow-xl duration-200"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary border border-border text-foreground group-hover:scale-105 transition-transform">
                      <ws.icon className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-border bg-secondary text-muted-foreground">
                      {ws.badge}
                    </span>
                  </div>

                  <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">
                    {ws.category}
                  </span>
                  <h3 className="text-lg font-bold text-foreground mt-1 mb-2">
                    {ws.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-6">
                    {ws.description}
                  </p>
                </div>

                <Link
                  href={ws.href}
                  className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl text-xs font-semibold border border-border bg-secondary hover:bg-primary hover:text-primary-foreground text-foreground transition-all cursor-pointer"
                >
                  <span>{ws.actionText}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Product Pillars (SaaS Style) */}
      <section id="pillars" className="py-16 sm:py-24 border-t border-border bg-secondary/30 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
              PHILOSOPHY
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Built for high-agency engineers.
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Traditional productivity software feels like a chore. DevHub is engineered to respect your cognitive bandwidth.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl border border-border bg-card space-y-3 shadow-xs">
              <div className="h-8 w-8 rounded-lg bg-secondary border border-border flex items-center justify-center text-foreground font-mono text-sm font-bold">
                01
              </div>
              <h3 className="text-sm font-bold text-foreground">
                Frictionless Velocity
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Add tasks in one keystroke, check them off with instantaneous feedback, and never fill out multi-field Jira forms again.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-border bg-card space-y-3 shadow-xs">
              <div className="h-8 w-8 rounded-lg bg-secondary border border-border flex items-center justify-center text-foreground font-mono text-sm font-bold">
                02
              </div>
              <h3 className="text-sm font-bold text-foreground">
                Deep Work & Sprint Flow
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Enter deep work without switching tabs. Run timed focus sprints and eliminate distractions to ship quality code faster.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-border bg-card space-y-3 shadow-xs">
              <div className="h-8 w-8 rounded-lg bg-secondary border border-border flex items-center justify-center text-foreground font-mono text-sm font-bold">
                03
              </div>
              <h3 className="text-sm font-bold text-foreground">
                Progress in Your Profile
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your 35-day activity heat matrix, consistency streaks, and velocity metrics live cleanly inside your personal profile hub.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Daily Flow Architecture */}
      <section id="flow" className="py-16 sm:py-24 border-t border-border relative z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-border bg-card p-8 sm:p-12 shadow-xl space-y-8">
            <div className="space-y-2">
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                DAILY CADENCE
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                How a day inside DevHub works
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-border">
              <div className="space-y-2">
                <span className="font-mono text-xs text-muted-foreground">09:00 AM • Morning</span>
                <h4 className="text-sm font-bold text-foreground">1. Check Off Daily Rituals</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Review code, review RFCs, or solve 1 algorithm problem to light up your daily consistency block.
                </p>
              </div>

              <div className="space-y-2">
                <span className="font-mono text-xs text-muted-foreground">11:30 AM • Midday</span>
                <h4 className="text-sm font-bold text-foreground">2. Launch 50m Deep Flow</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Run a dedicated focus timer and execute your single most important feature sprint with zero distractions.
                </p>
              </div>

              <div className="space-y-2">
                <span className="font-mono text-xs text-muted-foreground">05:30 PM • EOD</span>
                <h4 className="text-sm font-bold text-foreground">3. Review Profile Progress</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Check your daily momentum score, milestones completed, and inspect your 35-day streak heatmap.
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-foreground">Ready to streamline your workflow?</p>
                <p className="text-xs text-muted-foreground">Free, open-source, and zero configuration required.</p>
              </div>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all cursor-pointer shadow-md active:scale-95 shrink-0"
              >
                <span>Enter Workspace Now</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Clean SaaS Footer */}
      <footer className="border-t border-border bg-card py-12 relative z-10 transition-colors duration-150">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-foreground" />
            <span className="font-bold text-foreground">DevHub</span>
            <span className="hidden sm:inline">• Developer Productivity Workspace</span>
          </div>

          <div className="flex items-center gap-6 font-mono text-[11px]">
            <Link href="/dashboard" className="hover:text-foreground transition-colors">
              Workspace
            </Link>
            <Link href="/tasks" className="hover:text-foreground transition-colors">
              Tasks
            </Link>
            <Link href="/habits" className="hover:text-foreground transition-colors">
              Habits
            </Link>
            <Link href="/goals" className="hover:text-foreground transition-colors">
              Goals
            </Link>
            <Link href="/profile" className="hover:text-foreground transition-colors">
              Profile
            </Link>
          </div>

          <p className="font-mono text-[11px] text-muted-foreground">
            Designed for flow & velocity.
          </p>
        </div>
      </footer>
    </div>
  );
}
