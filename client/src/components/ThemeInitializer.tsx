"use client";

import { useEffect } from "react";
import { useUIStore } from "@/stores/useUIStore";

export function ThemeInitializer() {
  const initTheme = useUIStore((state) => state.initTheme);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return null;
}
