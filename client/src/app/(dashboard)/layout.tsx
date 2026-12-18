import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { AuthGuard } from "@/components/auth/AuthGuard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="flex h-screen overflow-hidden bg-background text-foreground relative transition-colors duration-150">
        {/* Background subtle dot grid */}
        <div className="fixed inset-0 pointer-events-none bg-grid-pattern opacity-40 z-0" />
        <div className="fixed inset-0 pointer-events-none bg-ambient-gradient z-0" />

        {/* Docked sidebar */}
        <Sidebar />

        {/* Main console area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10 bg-background transition-colors duration-150">
          <Navbar />
          <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            <div className="mx-auto max-w-7xl animate-in fade-in duration-200">
              {children}
            </div>
          </main>
        </div>

        <CommandPalette />
      </div>
    </AuthGuard>
  );
}
