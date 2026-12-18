"use client";

import { useState, useEffect } from "react";
import { StickyNote, Copy, Check, Trash2 } from "@/components/ui/google-icon";
import { toast } from "sonner";

const DEFAULT_NOTE = `// Dev Quick Scratchpad
// Notes, quick curl snippets, terminal commands & links
`;

export function DevScratchpad() {
  const [content, setContent] = useState<string>(DEFAULT_NOTE);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("devhub_scratchpad");
      if (saved !== null) {
        setContent(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleChange = (val: string) => {
    setContent(val);
    try {
      localStorage.setItem("devhub_scratchpad", val);
    } catch {
      // ignore
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success("Copied scratchpad to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleClear = () => {
    setContent("");
    try {
      localStorage.removeItem("devhub_scratchpad");
    } catch {
      // ignore
    }
    toast.success("Scratchpad cleared");
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xl transition-all hover:border-foreground/20">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary border border-border text-foreground">
            <StickyNote className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-foreground tracking-wide uppercase">
              Dev Scratchpad
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Auto-saved local notes & snippet staging
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopy}
            title="Copy to clipboard"
            className="p-1.5 rounded-lg border border-border bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
          <button
            onClick={handleClear}
            title="Clear scratchpad"
            className="p-1.5 rounded-lg border border-border bg-secondary text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-3">
        <textarea
          value={content}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Paste snippets, terminal commands, or quick thoughts..."
          rows={6}
          className="w-full bg-background border border-input rounded-xl p-3 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-all resize-none leading-relaxed"
        />
        <div className="mt-2 flex items-center justify-between text-[10px] text-muted-foreground font-mono">
          <span>{content.length} characters</span>
          <span>Saved locally in browser</span>
        </div>
      </div>
    </div>
  );
}
