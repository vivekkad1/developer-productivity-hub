import { auth, signIn } from "@/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, CheckCircle2 } from "lucide-react";
import Image from "next/image";

export const metadata = {
  title: "Login - Developer Productivity Hub",
  description: "Sign in to your Developer Productivity Hub workspace.",
};

export default async function LoginPage() {
  const session = await auth();

  // If already authenticated, redirect to dashboard
  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Left Half: Developer Visual & Branding (visible on md+) */}
      <div className="relative hidden w-1/2 overflow-hidden bg-slate-950 md:flex md:flex-col md:justify-between p-12 text-white">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/developer_workspace_login.png"
            alt="Developer Workspace"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover opacity-60 mix-blend-luminosity"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-slate-950/20 z-10" />
        </div>

        {/* Content Overlay */}
        <div className="relative z-20 flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/20 border border-primary/30 backdrop-blur-md">
            <Target className="h-5 w-5 text-primary" />
          </div>
          <span className="text-xl font-bold tracking-tight">Developer Productivity Hub</span>
        </div>

        <div className="relative z-20 space-y-6 max-w-lg">
          <h1 className="text-4xl font-extrabold tracking-tight leading-none bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
            Supercharge Your Developer Productivity.
          </h1>
          <p className="text-base text-slate-300 leading-relaxed">
            Developer Productivity Hub integrates tasks, habits, learning goals, and developer metrics into a single, cohesive operating system designed for software engineers.
          </p>
          
          <div className="space-y-3 pt-4 border-t border-white/10">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-sm text-slate-200">Unified Workspace</h4>
                <p className="text-xs text-slate-400">Track tasks, habits, and goals without switching apps.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-sm text-slate-200">Developer Integrations</h4>
                <p className="text-xs text-slate-400">Sync with GitHub, trace LeetCode progress, and read developer news.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-20 text-xs text-slate-500">
          © {new Date().getFullYear()} Developer Productivity Hub Inc. All rights reserved.
        </div>
      </div>

      {/* Right Half: Login form */}
      <div className="relative flex w-full flex-col justify-center items-center px-4 sm:px-6 lg:px-8 md:w-1/2">
        {/* Soft Background Gradients for the form half */}
        <div className="absolute top-1/4 right-1/4 h-80 w-80 rounded-full bg-primary/5 blur-3xl -z-10" />
        <div className="absolute bottom-1/4 left-1/4 h-80 w-80 rounded-full bg-accent/5 blur-3xl -z-10" />

        <div className="w-full max-w-md space-y-8 animate-in fade-in-50 slide-in-from-bottom-5 duration-500">
          <div className="flex flex-col items-center text-center md:hidden">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary shadow-xs">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="mt-6 text-2xl font-bold tracking-tight text-foreground text-center">
              Developer Productivity Hub
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              The developer operating system for productivity
            </p>
          </div>

          <Card className="border-border bg-card/40 backdrop-blur-md shadow-2xl p-2 sm:p-4">
            <CardHeader className="space-y-2 text-center">
              <CardTitle className="text-3xl font-bold text-card-foreground tracking-tight">Welcome</CardTitle>
              <CardDescription className="text-muted-foreground text-sm">
                Sign in with Google to access or create your customized developer workspace.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 pt-4">
              <form
                action={async () => {
                  "use server";
                  await signIn("google", { redirectTo: "/dashboard" });
                }}
              >
                <Button
                  type="submit"
                  variant="outline"
                  className="w-full py-6 text-base font-semibold flex items-center justify-center gap-3 transition-all cursor-pointer shadow-sm rounded-xl hover:bg-muted"
                >
                  {/* Google SVG Icon */}
                  <svg className="h-5 w-5" viewBox="0 0 24 24" width="24" height="24">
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
                  Continue with Google
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
