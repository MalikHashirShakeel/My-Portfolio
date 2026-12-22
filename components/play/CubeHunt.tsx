"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useBest } from "@/lib/best";
import { rgb } from "@/lib/color";
import { SOLVED } from "@/lib/content";
import { calm } from "@/lib/look";

const COLS = 27;
const ROWS = SOLVED / COLS;
const PERFECT = Math.ceil(Math.log2(SOLVED + 1));
const lower = (a: number, b: number) => a < b;
const secret = () => 1 + Math.floor(Math.random() * SOLVED);

/** One cube per solved problem, and a binary search to play on them. */
export default function CubeHunt() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const heights = useRef(new Float32Array(SOLVED).fill(1));
  const [goal, setGoal] = useState(0);
  const [range, setRange] = useState<[number, number]>([1, SOLVED]);
  const [guesses, setGuesses] = useState<number[]>([]);
  const [typed, setTyped] = useState("");
  const [best, report] = useBest("cubes", lower);
  const live = useRef({ range, guesses, goal, hover: -1 });
  const wake = useRef<() => void>(() => {});

  const last = guesses.at(-1);
  const found = !!goal && last === goal;

  useEffect(() => {
    live.current = { ...live.current, range, guesses, goal };
    wake.current();
  }, [range, guesses, goal]);

  // Isometric layout shared by drawing and hit testing.
  const grid = useCallback((w: number, h: number) => {
    const cell = Math.min(w / ((COLS + ROWS) * 0.88), (h - 14) / ((COLS + ROWS) * 0.44 + 2.4));
    const dx = cell * 0.86;
    const dy = cell * 0.43;
    const left = (w - (COLS + ROWS) * dx) / 2 + ROWS * dx;
    return { cell, dx, dy, left, top: h - (COLS + ROWS) * dy - cell * 0.35 };
  }, []);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    let frame = 0;
    let visible = false;
    // Top, right and left face of a cube in each colour, mixed once per palette.
    type Faces = [string, string, string];
    let tones: Record<"on" | "off" | "hit" | "said", Faces>;
    const colors = () => {
      const ink = rgb("--ink");
      const faces = (name: string) => {
        const base = rgb(name);
        return [0, 0.15, 0.3].map((d) => `rgb(${base.map((v, i) => Math.round(v + (ink[i] - v) * d)).join(" ")})`) as Faces;
      };
      tones = { on: faces("--num"), off: faces("--faint"), hit: faces("--skill"), said: faces("--name") };
    };
    const face = (fill: string, ...points: number[]) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(points[0], points[1]);
      for (let i = 2; i < 8; i += 2) ctx.lineTo(points[i], points[i + 1]);
      ctx.fill();
    };
    const draw = (now: number) => {
      frame = 0;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !visible) return;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      if (el.width !== Math.round(w * ratio) || el.height !== Math.round(h * ratio)) {
        el.width = Math.round(w * ratio);
        el.height = Math.round(h * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const { cell, dx, dy, left, top } = grid(w, h);
      const { range: [lo, hi], guesses: said, goal: g, hover } = live.current;
      const still = calm();
      const win = !!g && said.at(-1) === g;
      let moving = !still && !g;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const n = r * COLS + c + 1;
          const inside = n >= lo && n <= hi;
          const wave = still ? 0 : Math.sin(now / 700 + c * 0.42 + r * 0.55) * 0.5;
          let want = inside ? 1 + (g ? 0 : wave) : 0.12;
          if (win) want = n === g ? 2.4 : 0.12;
          if (n === hover && inside && !win) want += 0.5;
          const old = heights.current[n - 1];
          const next = still ? want : old + (want - old) * 0.16;
          heights.current[n - 1] = next;
          if (Math.abs(want - next) > 0.01) moving = true;
          const z = next * cell * 0.8;
          const x = left + (c - r) * dx;
          const y = top + (c + r) * dy + cell * 1.1;
          const color = win && n === g ? tones.hit : said.includes(n) ? tones.said : inside ? tones.on : tones.off;
          const sx = dx * 0.92;
          const sy = dy * 0.92;
          face(color[2], x - sx, y - z, x, y + sy - z, x, y + sy, x - sx, y);
          face(color[1], x + sx, y - z, x, y + sy - z, x, y + sy, x + sx, y);
          face(color[0], x, y - sy - z, x + sx, y - z, x, y + sy - z, x - sx, y - z);
        }
      }
      if (moving) frame = requestAnimationFrame(draw);
    };
    wake.current = () => {
      if (!frame && visible) frame = requestAnimationFrame(draw);
    };
    const recolor = () => {
      colors();
      wake.current();
    };
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake.current();
    });
    const sized = new ResizeObserver(() => wake.current());
    colors();
    seen.observe(el);
    sized.observe(el);
    addEventListener("look", recolor);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      removeEventListener("look", recolor);
      wake.current = () => {};
    };
  }, [grid]);

  /** Which cube is under the pointer, or -1. */
  const at = (e: React.PointerEvent | React.MouseEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    const { cell, dx, dy, left, top } = grid(box.width, box.height);
    const x = (e.clientX - box.left - left) / dx;
    // Aim at the raised tops, which is where people point.
    const y = (e.clientY - box.top - top - cell * 1.1 + cell * 0.8) / dy;
    const c = Math.round((x + y) / 2);
    const r = Math.round((y - x) / 2);
    return c >= 0 && r >= 0 && c < COLS && r < ROWS ? r * COLS + c + 1 : -1;
  };

  const start = () => {
    setGoal(secret());
    setRange([1, SOLVED]);
    setGuesses([]);
    setTyped("");
  };
  const guess = (n: number) => {
    if (!goal || found || n < range[0] || n > range[1]) return;
    const list = [...guesses, n];
    setGuesses(list);
    setTyped("");
    if (n === goal) return report(list.length);
    setRange(n < goal ? [n + 1, range[1]] : [range[0], n - 1]);
  };
  const point = (n: number) => {
    if (live.current.hover === n) return;
    live.current.hover = n;
    wake.current();
  };

  return (
    <div className="cubes">
      <canvas
        ref={canvas} role="img" aria-label={`${SOLVED} cubes, one for each solved problem. ${range[1] - range[0] + 1} still in play.`} data-live={!!goal && !found}
        onClick={(e) => guess(at(e))} onPointerMove={(e) => point(goal && !found ? at(e) : -1)} onPointerLeave={() => point(-1)}
      />
      <div className="cubes-play">
        <p role="status">
          {!goal ? `One of these cubes is hiding something. Find it in ${PERFECT} guesses or fewer.`
            : found ? `Found it: number ${goal}, in ${guesses.length} ${guesses.length === 1 ? "guess" : "guesses"}. ${guesses.length <= PERFECT ? "Binary search would be proud." : `Halving the range each time takes ${PERFECT} at most.`}`
              : last === undefined ? `Pick any cube from 1 to ${SOLVED}.` : `It's ${last < goal ? "higher" : "lower"} than ${last}. Between ${range[0]} and ${range[1]}, guess ${guesses.length + 1}.`}
        </p>
        {!goal || found
          ? <button type="button" className="btn" onClick={start}>{found ? "Hide it again" : "Hide it"}</button>
          : (
            <form className="room-line" onSubmit={(e) => { e.preventDefault(); guess(Number(typed)); }}>
              <label className="sr" htmlFor="cube-in">Cube number</label>
              <input id="cube-in" type="number" min={range[0]} max={range[1]} value={typed} placeholder={`${range[0]} to ${range[1]}`} onChange={(e) => setTyped(e.target.value)} />
              <button type="submit" className="btn">Guess</button>
            </form>
          )}
        {best > 0 && <span className="note">Best: {best}</span>}
      </div>
    </div>
  );
}
