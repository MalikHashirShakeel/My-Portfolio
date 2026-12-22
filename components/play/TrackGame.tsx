"use client";

import { useEffect, useRef, useState } from "react";
import { useBest } from "@/lib/best";

type Phase = "ready" | "show" | "move" | "pick" | "done";
type Dot = { x: number; y: number; vx: number; vy: number };

const higher = (a: number, b: number) => a > b;
const setup = (level: number) => ({ dots: Math.min(16, 7 + level), targets: Math.min(6, 2 + Math.floor(level / 2)), speed: 105 + level * 16, time: 4.5 + level * 0.25 });

/** Multiple object tracking: the job ByteTrack does on every frame. */
export default function TrackGame() {
  const field = useRef<HTMLDivElement>(null);
  const dots = useRef<Dot[]>([]);
  const [level, setLevel] = useState(1);
  const [phase, setPhase] = useState<Phase>("ready");
  const [goal, setGoal] = useState<Set<number>>(new Set());
  const [picked, setPicked] = useState<number[]>([]);
  const [best, report] = useBest("track", higher);
  const { dots: count, targets, speed, time } = setup(level);

  const place = () => {
    const el = field.current;
    if (!el) return;
    [...el.querySelectorAll<HTMLElement>(".dot")].forEach((d, i) => {
      const p = dots.current[i];
      if (p) d.style.transform = `translate(${p.x * (el.clientWidth - d.offsetWidth)}px, ${p.y * (el.clientHeight - d.offsetHeight)}px)`;
    });
  };

  const begin = (n: number) => {
    const s = setup(n);
    const cols = Math.ceil(Math.sqrt(s.dots * 1.8));
    const rows = Math.ceil(s.dots / cols);
    dots.current = Array.from({ length: s.dots }, (_, i) => {
      const a = Math.random() * Math.PI * 2;
      return {
        x: ((i % cols) + 0.25 + Math.random() * 0.5) / cols, y: (Math.floor(i / cols) + 0.25 + Math.random() * 0.5) / rows,
        vx: Math.cos(a), vy: Math.sin(a),
      };
    });
    const order = Array.from({ length: s.dots }, (_, i) => i).sort(() => Math.random() - 0.5);
    setGoal(new Set(order.slice(0, s.targets)));
    setPicked([]);
    setLevel(n);
    setPhase("show");
  };

  useEffect(() => {
    place();
    const el = field.current;
    if (!el) return;
    const sized = new ResizeObserver(place);
    sized.observe(el);
    if (phase === "show") {
      const t = setTimeout(() => setPhase("move"), 1900);
      return () => {
        clearTimeout(t);
        sized.disconnect();
      };
    }
    if (phase !== "move") return () => sized.disconnect();
    let frame = 0;
    let last = 0;
    let left = time;
    const loop = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      left -= dt;
      const w = el.clientWidth;
      const h = el.clientHeight;
      for (const p of dots.current) {
        // A slow random turn keeps paths crossing without looking jittery.
        const a = Math.atan2(p.vy, p.vx) + (Math.random() - 0.5) * dt * 7;
        p.vx = Math.cos(a);
        p.vy = Math.sin(a);
        p.x += (p.vx * speed * dt) / w;
        p.y += (p.vy * speed * dt) / h;
        if (p.x < 0 || p.x > 1) { p.vx = -p.vx; p.x = Math.min(1, Math.max(0, p.x)); }
        if (p.y < 0 || p.y > 1) { p.vy = -p.vy; p.y = Math.min(1, Math.max(0, p.y)); }
      }
      place();
      if (left <= 0) return setPhase("pick");
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
    };
  }, [phase, speed, time]);

  const pick = (i: number) => {
    if (phase !== "pick") return;
    const next = picked.includes(i) ? picked.filter((p) => p !== i) : [...picked, i];
    setPicked(next);
    if (next.length < targets) return;
    setPhase("done");
    if (next.every((p) => goal.has(p))) report(level);
  };

  const kept = picked.filter((p) => goal.has(p)).length;
  const won = phase === "done" && kept === targets;
  const say = {
    ready: `Remember the marked cars. When they stop, find all ${targets}.`,
    show: `Remember these ${targets}.`,
    move: "Keep your eyes on them.",
    pick: `Which ${targets} were marked? ${targets - picked.length} to go.`,
    done: won ? `All ${targets} IDs kept.` : `${kept} of ${targets} IDs kept. A tracker calls that ${targets - kept} ID ${targets - kept === 1 ? "switch" : "switches"}.`,
  }[phase];

  return (
    <div className="game-track">
      <div className="row">
        <p role="status"><strong>Level {level}.</strong> {say}</p>
        <div className="row tight">
          {best > 0 && <span className="note">Best: level {best}</span>}
          {phase === "ready" && <button type="button" className="btn" onClick={() => begin(1)}>Start</button>}
          {phase === "done" && <button type="button" className="btn" onClick={() => begin(won ? level + 1 : level)}>{won ? "Next level" : "Try again"}</button>}
        </div>
      </div>
      <div className="field" ref={field} data-phase={phase}>
        {phase !== "ready" && Array.from({ length: count }, (_, i) => {
          const marked = (phase === "show" || phase === "done") && goal.has(i);
          return (
            <button
              key={i} type="button" className="dot" disabled={phase !== "pick"} data-marked={marked} data-picked={picked.includes(i)}
              data-wrong={phase === "done" && picked.includes(i) && !goal.has(i)} aria-pressed={picked.includes(i)} aria-label={`Car ${i + 1}${marked ? ", marked" : ""}`} onClick={() => pick(i)}
            >
              <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 20l3-8a4 4 0 0 1 4-3h10a4 4 0 0 1 4 3l3 8a4 4 0 0 1 2 3v7a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-1H12v1a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-7a4 4 0 0 1 2-3zm4-1h16l-2-6H14z" fill="currentColor" /></svg>
            </button>
          );
        })}
      </div>
      <p className="note">ByteTrack and BoT-SORT do this for every vehicle on the road above, on every frame.</p>
    </div>
  );
}
