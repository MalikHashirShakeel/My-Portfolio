"use client";

import { useCallback, useSyncExternalStore } from "react";

/** A personal best, kept in this browser only. */
const memory = new Map<string, number>();
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
const read = (key: string) => {
  if (!memory.has(key)) {
    try {
      memory.set(key, Number(localStorage.getItem(`best:${key}`)) || 0);
    } catch {
      memory.set(key, 0);
    }
  }
  return memory.get(key)!;
};

/** 0 means nothing has been scored yet. */
export function useBest(key: string, better: (next: number, old: number) => boolean) {
  const best = useSyncExternalStore(subscribe, () => read(key), () => 0);
  const report = useCallback((score: number) => {
    const old = read(key);
    if (old && !better(score, old)) return;
    memory.set(key, score);
    try {
      localStorage.setItem(`best:${key}`, String(score));
    } catch {
      // Kept for this visit only.
    }
    listeners.forEach((fn) => fn());
  }, [key, better]);
  return [best, report] as const;
}
