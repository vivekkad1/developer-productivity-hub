export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="space-y-2">
          <div className="h-7 w-48 bg-muted rounded-lg" />
          <div className="h-4 w-72 bg-muted/60 rounded-md" />
        </div>
        <div className="h-9 w-32 bg-muted rounded-lg" />
      </div>

      {/* Grid Content Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <div className="h-36 bg-card border border-border rounded-xl p-4 space-y-3">
            <div className="h-4 w-36 bg-muted rounded" />
            <div className="h-8 w-full bg-muted/50 rounded" />
            <div className="h-8 w-3/4 bg-muted/40 rounded" />
          </div>
          <div className="h-64 bg-card border border-border rounded-xl p-4 space-y-3">
            <div className="h-4 w-40 bg-muted rounded" />
            <div className="space-y-2 pt-2">
              <div className="h-10 w-full bg-muted/40 rounded-lg" />
              <div className="h-10 w-full bg-muted/40 rounded-lg" />
              <div className="h-10 w-full bg-muted/40 rounded-lg" />
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-48 bg-card border border-border rounded-xl p-4 space-y-3">
            <div className="h-4 w-28 bg-muted rounded" />
            <div className="h-16 w-full bg-muted/50 rounded-lg" />
            <div className="h-6 w-1/2 bg-muted/40 rounded" />
          </div>
          <div className="h-52 bg-card border border-border rounded-xl p-4 space-y-3">
            <div className="h-4 w-32 bg-muted rounded" />
            <div className="space-y-2 pt-2">
              <div className="h-8 w-full bg-muted/40 rounded" />
              <div className="h-8 w-full bg-muted/40 rounded" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
