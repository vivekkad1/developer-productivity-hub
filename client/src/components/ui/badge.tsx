import * as React from "react";
import { cn } from "../../lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default:
      "border-border bg-primary/10 text-primary hover:bg-primary/15",
    secondary:
      "border-border bg-secondary text-secondary-foreground hover:bg-secondary/80",
    destructive:
      "border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20",
    outline:
      "border-border text-muted-foreground bg-transparent hover:border-foreground/30 hover:text-foreground",
    success:
      "border-border bg-primary/15 text-foreground font-semibold hover:bg-primary/25",
    warning:
      "border-border bg-muted text-muted-foreground hover:text-foreground",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider uppercase transition-colors select-none",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
