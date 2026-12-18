"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, token, loading, demoLogin } = useAuth();
  const router = useRouter();
  const [showRescueAction, setShowRescueAction] = useState(false);

  // If loading exceeds 2.5s, provide rescue actions so user is never trapped
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowRescueAction(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loading && (!token || !user)) {
      router.replace("/login");
    }
  }, [loading, token, user, router]);

  // If user is already hydrated, render immediately without delay
  if (user && token) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-3 font-mono text-xs text-muted-foreground p-6 max-w-sm text-center animate-in fade-in duration-200">
          <div className="h-6 w-6 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
          <span className="font-semibold text-foreground tracking-wide">AUTHENTICATING WORKSPACE...</span>
          <p className="text-[11px] text-muted-foreground">Connecting to your developer workspace</p>

          {showRescueAction && (
            <div className="mt-4 flex flex-col items-center gap-2 pt-3 border-t border-border w-full">
              <p className="text-[10px] text-amber-500 font-sans">
                Connection is taking longer than expected.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => router.replace("/login")}
                  className="px-3 py-1.5 rounded-lg border border-border bg-secondary text-foreground text-xs hover:bg-secondary/80 transition-colors cursor-pointer"
                >
                  Go to Login
                </button>
                <button
                  type="button"
                  onClick={() => demoLogin()}
                  className="px-3 py-1.5 rounded-lg bg-foreground text-background text-xs font-semibold hover:bg-foreground/90 transition-colors cursor-pointer"
                >
                  Enter as Guest
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!token || !user) {
    return null;
  }

  return <>{children}</>;
}
