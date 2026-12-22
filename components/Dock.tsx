"use client";

import { useEffect, useRef, useState } from "react";
import { KINDS, type Kind } from "@/lib/content";

const root = () => document.documentElement;

const spans = (kind: Kind) =>
  [...document.querySelectorAll<HTMLElement>(`main .ent[data-k="${kind}"]`)].filter(
    (el) => el.getClientRects().length > 0,
  );

const clearCurrent = () =>
  document.querySelectorAll(".ent[data-current]").forEach((el) => el.removeAttribute("data-current"));

/** Find-in-page, but for kinds of things instead of words. */
export default function Dock() {
  const [kind, setKind] = useState<Kind | null>(null);
  const [masked, setMasked] = useState(false);
  const [at, setAt] = useState({ index: -1, total: 0 });

  const clear = () => {
    delete root().dataset.focus;
    clearCurrent();
    setKind(null);
  };

  const pick = (next: Kind) => {
    if (next === kind) return clear();
    clearCurrent();
    root().dataset.focus = next;
    setKind(next);
    setAt({ index: -1, total: spans(next).length });
  };

  const step = (dir: 1 | -1) => {
    if (!kind) return;
    const list = spans(kind);
    if (!list.length) return;
    let index: number;
    if (at.index < 0) {
      // First step: start from wherever the visitor is reading.
      const middle = innerHeight / 2;
      const below = list.findIndex((el) => el.getBoundingClientRect().top > middle);
      if (dir === 1) index = below < 0 ? 0 : below;
      else index = below < 0 ? list.length - 1 : (below - 1 + list.length) % list.length;
    } else {
      index = (at.index + dir + list.length) % list.length;
    }
    clearCurrent();
    list[index].dataset.current = "";
    list[index].scrollIntoView({ block: "center" });
    setAt({ index, total: list.length });
  };

  const mask = () => {
    const next = !masked;
    if (next) root().dataset.mask = "";
    else delete root().dataset.mask;
    setMasked(next);
  };

  // The 3D set in the intro picks labels too.
  const pickRef = useRef(pick);
  useEffect(() => {
    pickRef.current = pick;
  });
  useEffect(() => {
    const onPick = (e: Event) => pickRef.current((e as CustomEvent<Kind>).detail);
    addEventListener("pick-label", onPick);
    return () => removeEventListener("pick-label", onPick);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !root().dataset.focus) return;
      delete root().dataset.focus;
      clearCurrent();
      setKind(null);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      delete root().dataset.focus;
      delete root().dataset.mask;
    };
  }, []);

  return (
    <div className="dock" role="region" aria-label="Labels on this page">
      <div className="dock-chips">
        {KINDS.map(({ kind: k, label }) => (
          <button key={k} type="button" className="chip" data-k={k} aria-pressed={kind === k} onClick={() => pick(k)}>
            {label}
          </button>
        ))}
        <button type="button" className="chip chip-mask" aria-pressed={masked} onClick={mask}>
          Mask all
        </button>
      </div>
      {kind && (
        <div className="dock-nav">
          <span aria-live="polite">
            {at.index < 0 ? `${at.total} found` : `${at.index + 1} of ${at.total}`}
          </span>
          <button type="button" className="dock-btn" onClick={() => step(-1)} aria-label="Previous match">
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 10.5l5-5 5 5" /></svg>
          </button>
          <button type="button" className="dock-btn" onClick={() => step(1)} aria-label="Next match">
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 5.5l5 5 5-5" /></svg>
          </button>
          <button type="button" className="dock-btn" onClick={clear} aria-label="Clear highlight">
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
