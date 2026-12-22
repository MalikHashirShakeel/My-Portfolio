"use client";

import { useEffect, useRef, useState } from "react";
import { KINDS } from "@/lib/content";
import { defaults, MARKS, PALETTES, setLook, SIZES, useLook, type Look } from "@/lib/look";
import Seg from "./Seg";

const random = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

/** The look panel: visitors can restyle the whole site, and it is remembered. */
export default function Studio() {
  const [open, setOpen] = useState(false);
  const look = useLook();
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOpen(false);
      button.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const middle = (e: React.MouseEvent) => ({ x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2 });
  const shuffle = (e: React.MouseEvent) => {
    const others = PALETTES.filter((p) => p.id !== look.palette);
    setLook({ palette: random(others).id, turn: random([0, 0, 40, 160, 220, 300]), marks: random(MARKS).id }, middle(e));
  };
  const reset = (e: React.MouseEvent) => setLook({ ...defaults, theme: look.theme }, middle(e));

  return (
    <div ref={box} className="studio">
      <button
        ref={button}
        type="button"
        className="icon-btn"
        aria-expanded={open}
        aria-controls="studio"
        aria-label="Change how the site looks"
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M4 7h7M17 7h3M4 17h3M13 17h7" />
          <circle cx="14" cy="7" r="2.8" />
          <circle cx="10" cy="17" r="2.8" />
        </svg>
      </button>
      {open && (
        <div id="studio" className="studio-panel" role="region" aria-label="Look">
          <div className="row">
            <h2>Make it yours</h2>
            <button type="button" className="icon-btn" aria-label="Close" onClick={() => { setOpen(false); button.current?.focus(); }}>
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M3 3l10 10M13 3L3 13" /></svg>
            </button>
          </div>
          <div className="swatches" role="group" aria-label="Palette">
            {PALETTES.map((p) => (
              <button key={p.id} type="button" className="swatch" aria-pressed={look.palette === p.id} onClick={(e) => setLook({ palette: p.id }, middle(e))}>
                <span className="swatch-row" data-swatch={p.id} aria-hidden="true">
                  {KINDS.map((k) => <i key={k.kind} data-k={k.kind} />)}
                </span>
                {p.label}
              </button>
            ))}
          </div>
          <label className="studio-line">
            <span>Turn the colours</span>
            <input type="range" className="hue" min={0} max={355} step={5} value={look.turn} onChange={(e) => setLook({ turn: Number(e.target.value) })} />
          </label>
          <div className="studio-line"><span>Labels</span><Seg<Look["marks"]> label="Label style" options={MARKS} value={look.marks} onChange={(marks) => setLook({ marks })} /></div>
          <div className="studio-line"><span>Text size</span><Seg<Look["size"]> label="Text size" options={SIZES} value={look.size} onChange={(size) => setLook({ size })} /></div>
          <div className="studio-pair">
            <label className="check"><input type="checkbox" checked={look.depth === "on"} onChange={(e) => setLook({ depth: e.target.checked ? "on" : "off" })} />3D scenes</label>
            <label className="check"><input type="checkbox" checked={look.motion === "full"} onChange={(e) => setLook({ motion: e.target.checked ? "full" : "calm" })} />Animation</label>
          </div>
          <div className="studio-pair">
            <button type="button" className="btn btn-s" onClick={shuffle}>Surprise me</button>
            <button type="button" className="btn btn-s btn-line" onClick={reset}>Reset</button>
          </div>
        </div>
      )}
    </div>
  );
}
