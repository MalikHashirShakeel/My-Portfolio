"use client";

import { useSyncExternalStore } from "react";

import { allowed, defaults, type Look } from "./lookscript";

export * from "./lookscript";

let current: Look | null = null;
const listeners = new Set<() => void>();

function load(): Look {
  const data = document.documentElement.dataset;
  const look = { ...defaults } as Record<string, string | number>;
  for (const key in allowed) if (data[key]) look[key] = data[key]!;
  look.turn = Number(document.documentElement.style.getPropertyValue("--turn")) || 0;
  return look as Look;
}

const get = () => (current ??= load());

function apply(look: Look) {
  const root = document.documentElement;
  for (const key in allowed) root.dataset[key] = String(look[key as keyof Look]);
  if (look.turn) {
    root.dataset.turn = "";
    root.style.setProperty("--turn", String(look.turn));
  } else {
    delete root.dataset.turn;
    root.style.removeProperty("--turn");
  }
  window.dispatchEvent(new Event("look"));
}

export const calm = () =>
  document.documentElement.dataset.motion === "calm" || matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Pass the click position to spread a colour change out from the control. */
export function setLook(patch: Partial<Look>, from?: { x: number; y: number }) {
  current = { ...get(), ...patch };
  try {
    localStorage.setItem("look", JSON.stringify(current));
  } catch {
    // Private mode: the choice simply lasts for this visit.
  }
  listeners.forEach((fn) => fn());

  if (!from || calm() || !document.startViewTransition) return apply(current);
  const change = document.startViewTransition(() => apply(get()));
  const reach = Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y));
  change.ready
    .then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${from.x}px ${from.y}px)`, `circle(${reach}px at ${from.x}px ${from.y}px)`] },
        { duration: 520, easing: "cubic-bezier(0.3, 0, 0.1, 1)", pseudoElement: "::view-transition-new(root)" },
      ),
    )
    // A newer change replaces this one; the colours still end up right.
    .catch(() => {});
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};

export const useLook = () => useSyncExternalStore(subscribe, get, () => defaults);
