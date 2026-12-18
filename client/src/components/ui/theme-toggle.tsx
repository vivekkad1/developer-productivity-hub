"use client";

import { useState, useEffect } from "react";
import { Moon, Sun } from "@/components/ui/google-icon";
import { useUIStore } from "../../stores/useUIStore";
import { Button } from "./button";

export function ThemeToggle() {
  const { theme, toggleTheme } = useUIStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Button
      suppressHydrationWarning
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className="rounded-full hover:bg-muted text-muted-foreground hover:text-foreground"
      aria-label="Toggle theme"
    >
      {!mounted ? (
        <span className="h-5 w-5 block" />
      ) : theme === "dark" ? (
        <Sun className="h-5 w-5 text-amber-400 transition-all" />
      ) : (
        <Moon className="h-5 w-5 text-slate-700 transition-all" />
      )}
    </Button>
  );
}
