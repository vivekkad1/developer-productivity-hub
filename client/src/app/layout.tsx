import type { Metadata } from "next";
import "./globals.css";
import { Suspense } from "react";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeInitializer } from "@/components/ThemeInitializer";
import { NavigationProgressBar } from "@/components/NavigationProgressBar";
import { SessionInsightSplash } from "@/components/SessionInsightSplash";

export const metadata: Metadata = {
  title: "Developer Productivity Hub",
  description: "Unified developer operating system for tasks, habits, learning, GitHub, and LeetCode.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var saved = localStorage.getItem('theme');
                if (saved === 'light') {
                  document.documentElement.classList.remove('dark');
                } else {
                  document.documentElement.classList.add('dark');
                }
              } catch (e) {}

              try {
                var isReload = false;
                if (window.performance && window.performance.getEntriesByType) {
                  var navs = window.performance.getEntriesByType('navigation');
                  if (navs && navs.length > 0 && navs[0].type === 'reload') {
                    isReload = true;
                  }
                }
                var alreadyShown = sessionStorage.getItem('devhub_insight_shown') === 'true';
                if (alreadyShown || isReload) {
                  document.documentElement.classList.add('no-insight');
                  sessionStorage.setItem('devhub_insight_shown', 'true');
                }
              } catch (e) {}
            `,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
          rel="stylesheet"
        />
      </head>
      <body
        className="min-h-screen bg-background font-sans antialiased text-foreground"
        suppressHydrationWarning
        data-gramm="false"
        data-gramm_editor="false"
        data-enable-grammarly="false"
      >
        <Suspense fallback={null}>
          <NavigationProgressBar />
        </Suspense>
        <ThemeInitializer />
        <AuthProvider>
          <SessionInsightSplash />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
