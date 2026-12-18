"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useUIStore } from "@/stores/useUIStore";
import { 
  Menu, 
  Terminal, 
  User, 
  LogOut, 
  PanelLeft, 
  Compass, 
  CheckSquare, 
  Activity, 
  Target,
  LogIn
} from "@/components/ui/google-icon";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { ThemeToggle } from "../ui/theme-toggle";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { cn } from "@/lib/utils";

const topQuickLinks = [
  { name: "Dev Feed", href: "/dashboard", icon: Compass },
  { name: "Tasks", href: "/tasks", icon: CheckSquare },
  { name: "Habits", href: "/habits", icon: Activity },
  { name: "Goals", href: "/goals", icon: Target },
  { name: "Profile", href: "/profile", icon: User },
];

export function Navbar() {
  const pathname = usePathname();
  const { toggleSidebar, setCommandPaletteOpen } = useUIStore();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center border-b border-border bg-background/80 backdrop-blur-md px-4 sm:px-6 lg:px-8 transition-colors duration-150">
      <div className="mx-auto max-w-7xl w-full flex items-center justify-between gap-x-3 sm:gap-x-4">
        {/* Left Side: On-demand Menu Button + Brand & Quick Links */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Menu Drawer Toggle Button (Accessible on all screens) */}
          <Button
            variant="ghost"
            size="sm"
            className="flex items-center gap-1.5 sm:gap-2 text-muted-foreground hover:text-foreground border border-border/60 hover:bg-secondary px-2 sm:px-2.5 h-8.5 rounded-lg cursor-pointer"
            onClick={toggleSidebar}
            title="Open workspace navigation"
          >
            <PanelLeft className="h-4 w-4" />
            <span className="hidden sm:inline text-xs font-mono font-medium">Menu</span>
          </Button>

          {/* DevHub Brand Logo (Takes user to Landing Page) */}
          <Link href="/" title="Go to Landing Page" className="flex items-center gap-2 group mr-1 sm:mr-2 cursor-pointer">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-foreground text-background font-bold text-xs shadow-xs group-hover:scale-105 transition-transform">
              <Terminal className="h-4 w-4" />
            </div>
            <span className="font-bold text-sm tracking-tight text-foreground hidden md:inline group-hover:opacity-80 transition-opacity">
              DevHub
            </span>
          </Link>

          {/* Quick Top Nav Links */}
          <nav className="hidden lg:flex items-center gap-1 border-l border-border pl-3">
            {topQuickLinks.map((link) => {
              const isActive = pathname === link.href;
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  prefetch={true}
                  className={cn(
                    "flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors",
                    isActive
                      ? "bg-foreground text-background font-semibold shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Center: Command Palette Trigger */}
        <div className="flex-1 max-w-sm mx-1 sm:mx-2">
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="w-full flex items-center justify-between text-muted-foreground bg-secondary/50 hover:bg-secondary hover:border-foreground/20 border border-border text-xs px-2.5 sm:px-3 py-1.5 h-8.5 rounded-lg transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Terminal className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
              <span className="hidden sm:inline text-xs text-muted-foreground">
                Search or jump to...
              </span>
              <span className="inline sm:hidden text-xs">Search...</span>
            </div>
          </button>
        </div>

        {/* Right: Theme Toggle & User Avatar Menu */}
        <div className="flex items-center gap-x-1.5 sm:gap-x-2.5 shrink-0">
          <ThemeToggle />

          {/* User Profile Dropdown or Sign In Link */}
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="relative flex items-center gap-2 rounded-lg p-1 border border-transparent hover:border-border hover:bg-secondary/60 transition-all cursor-pointer focus:outline-none"
              >
                <Avatar className="h-7 w-7 rounded-md border border-border bg-secondary">
                  {user.image ? (
                    <AvatarImage src={user.image} alt={user.name || "User"} />
                  ) : null}
                  <AvatarFallback className="bg-secondary text-foreground text-xs font-bold">
                    {user.name ? user.name[0].toUpperCase() : "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden xl:flex flex-col text-left">
                  <span className="text-xs font-semibold text-foreground leading-tight truncate max-w-[120px]">
                    {user.name}
                  </span>
                  <span className="text-[10px] text-muted-foreground leading-tight font-mono">
                    @{user.name.toLowerCase().replace(/\s+/g, "_")}
                  </span>
                </div>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl border border-border bg-popover text-popover-foreground p-2 shadow-2xl z-50 animate-in fade-in-50 duration-150">
                  <div className="px-3 py-2 border-b border-border">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-foreground truncate">
                        {user.name}
                      </p>
                      <span className="font-mono text-[9px] text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                        Authenticated
                      </span>
                    </div>
                    {user.email && (
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {user.email}
                      </p>
                    )}
                    {(user.jobRole || user.title) && (
                      <p className="text-[11px] font-mono text-muted-foreground/80 truncate mt-0.5">
                        {user.jobRole || user.title}{user.company ? ` @ ${user.company}` : ""}
                      </p>
                    )}
                  </div>

                  <div className="py-1 space-y-0.5">
                    <Link
                      href="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 rounded-md px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                    >
                      <User className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>Profile & Progress Analytics</span>
                    </Link>
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2 rounded-md px-3 py-1.5 text-xs text-rose-500 hover:bg-rose-500/10 hover:text-rose-600 transition-colors cursor-pointer text-left"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium bg-foreground text-background hover:bg-foreground/90 transition-all shadow-xs"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
