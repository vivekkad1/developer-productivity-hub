export default function RootLoading() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground">
      <div className="flex flex-col items-center gap-3">
        <div className="h-7 w-7 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
        <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground animate-pulse">
          Loading...
        </span>
      </div>
    </div>
  );
}
