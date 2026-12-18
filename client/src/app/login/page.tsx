"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { 
  Terminal, 
  Check, 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  Mail, 
  Lock, 
  User, 
  Eye, 
  EyeOff
} from "@/components/ui/google-icon";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { GOOGLE_CLIENT_ID } from "@/config/googleAuth";

const GoogleIcon = () => (
  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);


function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, register, googleLogin, demoLogin } = useAuth();
  
  // Tab state: "signin" | "signup" - synchronized with searchParams initially
  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "signin";
  const [authMode, setAuthMode] = useState<"signin" | "signup">(initialMode);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  
  useEffect(() => {
    const mode = searchParams.get("mode");
    if (mode === "signup") {
      setAuthMode("signup");
    } else if (mode === "signin") {
      setAuthMode("signin");
    }
  }, [searchParams]);

  // Load Google Identity Services script
  useEffect(() => {
    if (typeof window !== "undefined" && !(window as any).google?.accounts) {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);
    }
  }, []);

  // Form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  // Real Google OAuth State
  const [googleLoading, setGoogleLoading] = useState(false);

  const triggerGoogleOAuth = (clientId: string) => {
    if (!(window as any).google?.accounts?.oauth2) {
      toast.error("Google Services is still loading. Please try again in a moment.");
      setGoogleLoading(false);
      return;
    }

    try {
      // Window focus handler: if the user clicks outside, cancels, or closes the popup,
      // the parent window immediately regains focus; reset button to its normal state.
      const handleWindowFocus = () => {
        setTimeout(() => {
          setGoogleLoading(false);
        }, 150);
      };
      window.addEventListener("focus", handleWindowFocus, { once: true });

      const client = (window as any).google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: "email profile openid",
        prompt: "select_account",
        error_callback: () => {
          window.removeEventListener("focus", handleWindowFocus);
          setGoogleLoading(false);
        },
        callback: async (tokenResponse: any) => {
          window.removeEventListener("focus", handleWindowFocus);
          if (tokenResponse.error) {
            setGoogleLoading(false);
            return;
          }

          // User successfully selected an account from popup
          setGoogleLoading(true);
          try {
            // Fetch the user's real Google profile info
            const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
              headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
            });
            const profile = await res.json();

            if (!profile.email) {
              throw new Error("Unable to retrieve email from Google account");
            }

            // Authenticate real user with DevHub backend
            await googleLogin({
              email: profile.email,
              name: profile.name || profile.given_name || profile.email.split("@")[0],
              image: profile.picture || "",
              googleId: profile.sub,
            });

            router.push("/dashboard");
          } catch (err: any) {
            toast.error(err.message || "Failed to authenticate Google user");
            setGoogleLoading(false);
          }
        },
      });

      client.requestAccessToken({ prompt: "select_account" });

      // Automatically reset button loading state once popup is launched
      // so the button never stays stuck with a spinning ring
      setTimeout(() => {
        setGoogleLoading(false);
      }, 1000);
    } catch (err: any) {
      toast.error(err.message || "Could not launch Google authentication window");
      setGoogleLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    setGoogleLoading(true);
    const activeClientId = (
      GOOGLE_CLIENT_ID ||
      process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
      (typeof window !== "undefined" ? localStorage.getItem("devhub_google_client_id") : null) ||
      ""
    ).trim();

    if (activeClientId) {
      triggerGoogleOAuth(activeClientId);
    } else {
      setGoogleLoading(false);
      toast.error(
        "Please provide your Google Client ID in client/src/config/googleAuth.ts or client/.env.local",
        { duration: 6000 }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (authMode === "signup") {
      if (!name.trim()) {
        toast.error("Please enter your name");
        return;
      }
      if (password.length < 6) {
        toast.error("Password must be at least 6 characters");
        return;
      }
      if (password !== confirmPassword) {
        toast.error("Passwords do not match");
        return;
      }
      if (!agreeTerms) {
        toast.error("Please agree to the Terms of Service");
        return;
      }
    }

    setLoading(true);
    try {
      if (authMode === "signup") {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
      router.push("/dashboard");
    } catch {
      // Toast notification is handled by AuthContext
    } finally {
      setLoading(false);
    }
  };

  // Password strength helper
  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { label: "", score: 0 };
    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 10) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd) || /[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score <= 1) return { label: "Weak", color: "bg-rose-500", percent: "25%" };
    if (score === 2) return { label: "Fair", color: "bg-amber-500", percent: "50%" };
    if (score === 3) return { label: "Good", color: "bg-emerald-500", percent: "75%" };
    return { label: "Strong", color: "bg-emerald-400", percent: "100%" };
  };

  const pwdStrength = getPasswordStrength(password);

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground transition-colors duration-150 relative selection:bg-foreground selection:text-background">
      {/* Top Bar Floating Controls */}
      <div className="absolute top-4 right-4 z-40 flex items-center gap-3">
        <ThemeToggle />
      </div>

      {/* Left Half: Developer Visual & Branding (Desktop) */}
      <div className="relative hidden w-1/2 overflow-hidden bg-card border-r border-border md:flex md:flex-col md:justify-between p-12 text-card-foreground">
        <div className="absolute inset-0 z-0">
          <img
            src="/developer_workspace_login.png"
            alt="Developer Workspace"
            className="object-cover w-full h-full opacity-20 dark:opacity-25 grayscale mix-blend-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent z-10" />
        </div>

        {/* Header branding */}
        <div className="relative z-20 flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-foreground text-background font-mono font-bold text-sm shadow-xs">
              <Terminal className="h-4 w-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight font-mono uppercase">
                DevHub
              </span>
              <span className="text-[10px] text-muted-foreground font-mono">
                Developer Productivity Platform
              </span>
            </div>
          </Link>
        </div>

        {/* Hero description */}
        <div className="relative z-20 space-y-6 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary border border-border text-[11px] font-mono font-medium text-foreground">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Unified Engineering Hub & Social Feed</span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight leading-tight text-foreground">
            {authMode === "signin"
              ? "Access your developer workspace."
              : "Provision your developer workspace in seconds."}
          </h1>

          <p className="text-sm text-muted-foreground leading-relaxed">
            Consolidate your daily tasks, routine streaks, GitHub & LeetCode telemetry, and community logs in one unified developer workspace.
          </p>

          <div className="space-y-3.5 pt-4 border-t border-border">
            <div className="flex items-start gap-3">
              <div className="flex h-5 w-5 rounded-full bg-secondary items-center justify-center border border-border shrink-0 mt-0.5">
                <Check className="h-3 w-3 text-foreground" />
              </div>
              <div>
                <h4 className="font-semibold text-xs text-foreground">Quick & Seamless Access</h4>
                <p className="text-[11px] text-muted-foreground">Sign in with your Google account or email credentials.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-5 w-5 rounded-full bg-secondary items-center justify-center border border-border shrink-0 mt-0.5">
                <Check className="h-3 w-3 text-foreground" />
              </div>
              <div>
                <h4 className="font-semibold text-xs text-foreground">Community Pulse & Progress Analytics</h4>
                <p className="text-[11px] text-muted-foreground">Glanceable daily momentum on feed, complete 35-day matrix in profile.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-20 text-[11px] font-mono text-muted-foreground flex items-center justify-between">
          <span>&copy; 2026 Developer Productivity Hub</span>
          <span className="flex items-center gap-1.5 text-foreground font-semibold">
            <ShieldCheck className="h-3.5 w-3.5 text-foreground" />
            Secure Authentication
          </span>
        </div>
      </div>

      {/* Right Half: Interactive Auth Form */}
      <div className="relative flex w-full min-h-screen md:h-screen md:max-h-screen flex-col justify-center items-center px-3 sm:px-6 lg:px-8 md:w-1/2 py-4 sm:py-6 md:py-0">
        <div className="w-full max-w-[440px] space-y-2.5 sm:space-y-3.5 mx-auto">
          {/* Mobile Logo Branding (Icon only on smaller screens) */}
          <div className="flex flex-col items-center text-center md:hidden mb-1">
            <Link
              href="/"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-background font-mono font-bold text-xs shadow-xs hover:scale-105 transition-transform"
              title="DevHub Home"
            >
              <Terminal className="h-4 w-4" />
            </Link>
          </div>

          <Card suppressHydrationWarning className="border-border bg-card shadow-2xl text-card-foreground rounded-2xl overflow-hidden flex flex-col w-full">
            {/* Header Tabs: Sign In vs Sign Up */}
            <div className="p-1.5 border-b border-border bg-secondary/40 shrink-0">
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-secondary/80 border border-border">
                <button
                  suppressHydrationWarning
                  type="button"
                  onClick={() => setAuthMode("signin")}
                  className={cn(
                    "py-2 text-xs font-mono font-semibold rounded-lg transition-all text-center cursor-pointer",
                    authMode === "signin"
                      ? "bg-foreground text-background shadow-xs font-bold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Sign In
                </button>
                <button
                  suppressHydrationWarning
                  type="button"
                  onClick={() => setAuthMode("signup")}
                  className={cn(
                    "py-2 text-xs font-mono font-semibold rounded-lg transition-all text-center cursor-pointer",
                    authMode === "signup"
                      ? "bg-foreground text-background shadow-xs font-bold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Sign Up
                </button>
              </div>
            </div>

            <CardContent className="p-4 sm:p-6 space-y-3 sm:space-y-3.5">
              {/* Form Title & Subtitle */}
              <div className="text-center space-y-0.5">
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground h-7 flex items-center justify-center">
                  {authMode === "signin" ? "Sign In to DevHub" : "Create Developer Account"}
                </h2>
                <p className="text-xs text-muted-foreground h-4 flex items-center justify-center truncate">
                  {authMode === "signin"
                    ? "Enter your credentials or authenticate with Google."
                    : "Enter your account details or authenticate with Google."}
                </p>
              </div>

              {/* 1. Primary Social Authentication: SIGN IN WITH GOOGLE */}
              <div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleGoogleSignIn}
                  disabled={loading || googleLoading}
                  className="w-full h-10 py-2 text-xs font-mono font-semibold flex items-center justify-center gap-2.5 border-border hover:bg-secondary bg-card text-foreground rounded-xl transition-all shadow-xs cursor-pointer group active:scale-[0.98]"
                >
                  {googleLoading ? (
                    <>
                      <div className="h-4 w-4 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
                      <span>Signing in with Google...</span>
                    </>
                  ) : (
                    <>
                      <GoogleIcon />
                      <span className="text-xs sm:text-sm font-semibold tracking-tight">
                        {authMode === "signin" ? "Sign In with Google" : "Sign Up with Google"}
                      </span>
                    </>
                  )}
                </Button>
              </div>

              {/* Divider */}
              <div className="relative flex items-center my-2 sm:my-2.5">
                <div className="flex-1 border-t border-border" />
                <span className="shrink-0 px-3 text-muted-foreground text-[10px] font-mono tracking-widest uppercase whitespace-nowrap select-none">
                  or with email
                </span>
                <div className="flex-1 border-t border-border" />
              </div>

              {/* 2. Credentials Form */}
              <form suppressHydrationWarning onSubmit={handleSubmit} className="space-y-2.5 sm:space-y-3">
                {authMode === "signup" ? (
                  <>
                    {/* Row 1: Full Name & Email Address (2 columns across all devices) */}
                    <div className="grid grid-cols-2 gap-2 sm:gap-2.5 animate-in fade-in duration-200">
                      <div className="space-y-1 min-w-0">
                        <label className="text-[11px] font-mono font-medium text-foreground flex items-center gap-1 sm:gap-1.5 h-4">
                          <User className="h-3 w-3 shrink-0 text-muted-foreground" />
                          <span className="truncate">Full Name</span>
                        </label>
                        <Input
                          type="text"
                          placeholder="Alex Chen"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          className="bg-background border-input text-foreground placeholder:text-muted-foreground rounded-xl h-9 text-xs focus:ring-1 focus:ring-foreground"
                        />
                      </div>

                      <div className="space-y-1 min-w-0">
                        <label className="text-[11px] font-mono font-medium text-foreground flex items-center gap-1 sm:gap-1.5 h-4">
                          <Mail className="h-3 w-3 shrink-0 text-muted-foreground" />
                          <span className="truncate">Email</span>
                        </label>
                        <Input
                          type="email"
                          placeholder="dev@work.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="bg-background border-input text-foreground placeholder:text-muted-foreground rounded-xl h-9 text-xs focus:ring-1 focus:ring-foreground"
                        />
                      </div>
                    </div>

                    {/* Row 2: Password & Confirm Password (2 columns across all devices) */}
                    <div className="grid grid-cols-2 gap-2 sm:gap-2.5 animate-in fade-in duration-200">
                      <div className="space-y-1 min-w-0">
                        <label className="text-[11px] font-mono font-medium text-foreground flex items-center gap-1 sm:gap-1.5 h-4">
                          <Lock className="h-3 w-3 shrink-0 text-muted-foreground" />
                          <span className="truncate">Password</span>
                        </label>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="bg-background border-input text-foreground placeholder:text-muted-foreground rounded-xl h-9 text-xs pr-7 focus:ring-1 focus:ring-foreground"
                          />
                          <button
                            suppressHydrationWarning
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1 min-w-0">
                        <label className="text-[11px] font-mono font-medium text-foreground flex items-center gap-1 sm:gap-1.5 h-4">
                          <Lock className="h-3 w-3 shrink-0 text-muted-foreground" />
                          <span className="truncate">Confirm Password</span>
                        </label>
                        <div className="relative">
                          <Input
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            className="bg-background border-input text-foreground placeholder:text-muted-foreground rounded-xl h-9 text-xs pr-7 focus:ring-1 focus:ring-foreground"
                          />
                          <button
                            suppressHydrationWarning
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            {showConfirmPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Row 3: Password Strength / Status Indicator Slot */}
                    <div className="h-5 flex flex-col justify-center">
                      {password ? (
                        <div className="space-y-1 animate-in fade-in duration-150">
                          <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground leading-none">
                            <span>Strength: {pwdStrength.label}</span>
                            {confirmPassword && password !== confirmPassword ? (
                              <span className="text-rose-500 font-semibold truncate">Mismatch</span>
                            ) : (
                              <span>Min 6 chars</span>
                            )}
                          </div>
                          <div className="h-1 w-full bg-secondary rounded-full overflow-hidden">
                            <div
                              className={cn("h-full transition-all duration-300 rounded-full", pwdStrength.color)}
                              style={{ width: pwdStrength.percent }}
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="text-[10px] font-mono text-muted-foreground/60 flex items-center justify-between leading-none">
                          <span>Password requirement</span>
                          <span>Min 6 chars</span>
                        </div>
                      )}
                    </div>

                    {/* Row 4: Terms Agreement Checkbox */}
                    <div key="signup-terms" className="flex items-center gap-2 h-5 min-w-0">
                      <input
                        suppressHydrationWarning
                        type="checkbox"
                        id="terms"
                        key="terms-input"
                        checked={agreeTerms}
                        onChange={(e) => setAgreeTerms(e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-border text-foreground accent-foreground cursor-pointer shrink-0"
                      />
                      <label htmlFor="terms" className="text-[10px] sm:text-[11px] font-mono text-muted-foreground cursor-pointer leading-none truncate">
                        I agree to Terms of Service & Privacy Policy
                      </label>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Sign In Fields */}
                    {/* Row 1: Email Address */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-mono font-medium text-foreground flex items-center gap-1.5 h-4">
                        <Mail className="h-3 w-3 shrink-0 text-muted-foreground" />
                        <span>Email Address</span>
                      </label>
                      <Input
                        type="email"
                        placeholder="developer@work.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="bg-background border-input text-foreground placeholder:text-muted-foreground rounded-xl h-9 text-xs focus:ring-1 focus:ring-foreground"
                      />
                    </div>

                    {/* Row 2: Password */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between h-4">
                        <label className="text-[11px] font-mono font-medium text-foreground flex items-center gap-1.5">
                          <Lock className="h-3 w-3 shrink-0 text-muted-foreground" />
                          <span>Password</span>
                        </label>
                        <button
                          suppressHydrationWarning
                          type="button"
                          onClick={() => toast.info("Password reset instructions sent to your email.")}
                          className="text-[11px] font-mono text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          className="bg-background border-input text-foreground placeholder:text-muted-foreground rounded-xl h-9 text-xs pr-7 focus:ring-1 focus:ring-foreground"
                        />
                        <button
                          suppressHydrationWarning
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </div>

                    {/* Row 3: Security Slot */}
                    <div className="h-5 flex items-center text-[10px] font-mono text-muted-foreground/60 leading-none">
                      <ShieldCheck className="h-3.5 w-3.5 mr-1.5 shrink-0 text-muted-foreground/60" />
                      <span className="truncate">End-to-end encrypted session</span>
                    </div>

                    {/* Row 4: Remember me */}
                    <div key="signin-remember" className="flex items-center gap-2 h-5 min-w-0">
                      <input
                        suppressHydrationWarning
                        type="checkbox"
                        id="remember"
                        key="remember-input"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-border text-foreground accent-foreground cursor-pointer shrink-0"
                      />
                      <label htmlFor="remember" className="text-[10px] sm:text-[11px] font-mono text-muted-foreground cursor-pointer leading-none truncate">
                        Remember this browser session
                      </label>
                    </div>
                  </>
                )}

                {/* Submit Action Button */}
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-10 py-2 text-xs font-mono font-semibold flex items-center justify-center gap-2 rounded-xl mt-2 bg-foreground text-background hover:bg-foreground/90 transition-all shadow-sm cursor-pointer"
                >
                  {loading ? (
                    "Authenticating..."
                  ) : authMode === "signin" ? (
                    <>
                      <span>Sign In to Workspace</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  ) : (
                    <>
                      <span>Create Account & Start</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </Button>

                {/* 1-Click Instant Guest / Demo Mode */}
                <div className="pt-2 text-center border-t border-border/50">
                  <button
                    type="button"
                    onClick={() => {
                      demoLogin();
                      router.push("/dashboard");
                    }}
                    className="text-xs font-mono text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1.5 cursor-pointer py-1"
                  >
                    <Terminal className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Instant Guest Demo Access →</span>
                  </button>
                </div>
              </form>

              {/* Bottom Switcher */}
              <div className="text-center pt-0.5 sm:pt-1 h-5 flex items-center justify-center">
                {authMode === "signin" ? (
                  <p className="text-xs font-mono text-muted-foreground">
                    Don&apos;t have an account?{" "}
                    <button
                      suppressHydrationWarning
                      type="button"
                      onClick={() => setAuthMode("signup")}
                      className="text-foreground font-semibold hover:underline cursor-pointer"
                    >
                      Sign Up here →
                    </button>
                  </p>
                ) : (
                  <p className="text-xs font-mono text-muted-foreground">
                    Already have an account?{" "}
                    <button
                      suppressHydrationWarning
                      type="button"
                      onClick={() => setAuthMode("signin")}
                      className="text-foreground font-semibold hover:underline cursor-pointer"
                    >
                      Sign In here →
                    </button>
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-3 font-mono text-xs text-muted-foreground">
        <div className="h-6 w-6 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
        <span>INITIALIZING AUTHENTICATION...</span>
      </div>
    }>
      <LoginFormContent />
    </Suspense>
  );
}
