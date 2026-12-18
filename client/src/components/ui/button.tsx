import * as React from "react";
import { cn } from "../../lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-xs sm:text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white disabled:pointer-events-none disabled:opacity-40 cursor-pointer active:scale-[0.98]";

    const variants = {
      default:
        "bg-primary text-primary-foreground font-semibold hover:bg-primary/90 border border-primary shadow-xs",
      destructive:
        "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-xs",
      outline:
        "border border-border bg-transparent hover:bg-muted text-foreground hover:text-foreground",
      secondary:
        "bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80",
      ghost:
        "text-muted-foreground hover:text-foreground hover:bg-muted",
      link:
        "text-primary underline-offset-4 hover:underline p-0 h-auto active:scale-100",
    };

    const sizes = {
      default: "h-9 px-4 py-2",
      sm: "h-8 rounded-md px-3 text-xs font-mono",
      lg: "h-10 rounded-lg px-6 text-sm",
      icon: "h-8.5 w-8.5 rounded-lg",
    };

    return (
      <button
        suppressHydrationWarning
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
