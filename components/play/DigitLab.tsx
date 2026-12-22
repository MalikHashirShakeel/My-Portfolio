"use client";

import { useEffect, useRef, useState } from "react";
import { forward, HELD_OUT, shrink } from "@/lib/digitnet";
import { calm } from "@/lib/look";
import type { NetProps } from "../three/net";
import Scene from "../three/Scene";

const load = () => import("../three/net");
const SIZE = 280;
const PEN = 30;
const blank = forward(new Float32Array(64));

/** Strokes for each digit on a 100 by 100 grid, for "Draw one for me". */
const STROKES: string[] = [
  "M50 16C28 16 26 40 26 52S30 86 50 86 75 66 75 50 70 16 50 16",
  "M38 30L54 16V86",
  "M28 34C30 14 70 10 72 34 73 52 40 66 28 84H75",
  "M30 20C52 8 74 20 68 36 64 46 54 48 48 48 62 48 76 56 72 70 66 90 36 90 28 78",
  "M58 14L26 60H76M60 40V88",
  "M70 16H36L32 46C46 38 72 42 72 64 72 88 38 92 28 78",
  "M64 14C40 24 28 48 28 64 28 92 72 92 72 68 72 46 38 46 30 62",
  "M26 18H74C62 40 50 60 44 88",
  "M50 48C28 42 30 14 50 14S72 42 50 48C24 54 26 88 50 88S76 54 50 48",
  "M70 34C68 12 32 10 30 32 30 54 66 52 70 34 72 54 68 74 62 88",
];

export default function DigitLab() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const frame = useRef(0);
  const [pass, setPass] = useState(blank);
  const [goal, setGoal] = useState(7);
  const [streak, setStreak] = useState(0);
  const [flat, setFlat] = useState(false);
  const won = useRef(false);

  const pen = () => canvas.current!.getContext("2d", { willReadFrequently: true })!;
  const setup = (c: CanvasRenderingContext2D) => {
    c.lineWidth = PEN;
    c.lineCap = c.lineJoin = "round";
    c.strokeStyle = "#000";
  };
  const read = () => {
    const small = shrink(pen().getImageData(0, 0, SIZE, SIZE).data, SIZE, SIZE);
    setPass(small ? forward(small) : blank);
  };
  const clear = () => {
    cancelAnimationFrame(frame.current);
    pen().clearRect(0, 0, SIZE, SIZE);
    setPass(blank);
    won.current = false;
  };
  const draw = (digit: number) => {
    clear();
    const c = pen();
    setup(c);
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", STROKES[digit]);
    const total = path.getTotalLength();
    let done = 0;
    const go = () => {
      const until = calm() ? total : Math.min(total, done + total / 42);
      c.beginPath();
      for (let s = done; s <= until; s += 1.5) {
        const p = path.getPointAtLength(s);
        // "4" lifts the pen once; a jump in the path starts a new line.
        const q = path.getPointAtLength(Math.max(0, s - 1.5));
        if (Math.hypot(p.x - q.x, p.y - q.y) > 4) c.moveTo(p.x * 2.8, p.y * 2.8);
        else c.lineTo(p.x * 2.8, p.y * 2.8);
      }
      c.stroke();
      done = until;
      read();
      if (done < total) frame.current = requestAnimationFrame(go);
    };
    go();
  };

  // Start with something drawn, so the network is already doing its job.
  const first = useRef(draw);
  useEffect(() => {
    const start = setTimeout(() => first.current(3), 500);
    const id = frame;
    return () => {
      clearTimeout(start);
      cancelAnimationFrame(id.current);
    };
  }, []);

  const point = (e: React.PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - box.left) / box.width) * SIZE, y: ((e.clientY - box.top) / box.height) * SIZE };
  };
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button) return;
    cancelAnimationFrame(frame.current);
    if (won.current) clear();
    e.currentTarget.setPointerCapture(e.pointerId);
    last.current = point(e);
    stroke(e);
  };
  const stroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!last.current) return;
    const to = point(e);
    const c = pen();
    setup(c);
    c.beginPath();
    c.moveTo(last.current.x, last.current.y);
    c.lineTo(to.x, to.y + 0.01);
    c.stroke();
    last.current = to;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(read);
  };
  const up = () => {
    if (!last.current) return;
    last.current = null;
    cancelAnimationFrame(frame.current);
    const small = shrink(pen().getImageData(0, 0, SIZE, SIZE).data, SIZE, SIZE);
    if (!small) return;
    const now = forward(small);
    setPass(now);
    if (now.best === goal && now.odds[goal] >= 0.6) {
      won.current = true;
      setStreak((s) => s + 1);
      setGoal((g) => (g + 1 + Math.floor(Math.random() * 9)) % 10);
    }
  };

  const empty = pass === blank;
  const sure = pass.odds[pass.best];

  return (
    <div className="lab-digit">
      <div className="lab-pad">
        <p className="lab-goal">Can you get it to read a <strong>{goal}</strong>?</p>
        <canvas
          ref={canvas} width={SIZE} height={SIZE} className="pad" role="img" aria-label="Drawing pad. The buttons below draw a digit for you."
          onPointerDown={down} onPointerMove={stroke} onPointerUp={up} onPointerCancel={up}
        />
        <div className="row tight">
          <button type="button" className="btn btn-s" onClick={clear}>Clear</button>
          <button type="button" className="btn btn-s btn-line" onClick={() => draw(Math.floor(Math.random() * 10))}>Draw one for me</button>
        </div>
        {streak > 0 && <p className="note">{streak} read correctly so far</p>}
      </div>
      <div className="lab-net">
        <p className="lab-say" aria-live="polite" data-testid="digit">
          {empty ? "Draw a digit from 0 to 9." : sure < 0.6 ? `Not sure. Maybe a ${pass.best}?` : `That's a ${pass.best}, ${Math.round(sure * 100)}% sure.`}
        </p>
        <Scene<NetProps> load={load} props={{ pass }} steps={3} label="Building the network" className="net-stage" onState={(ready) => setFlat(!ready)}>
          {flat && (
            <ol className="lab-flat">
              {pass.odds.map((o, d) => <li key={d}>{d}<span className="bar" data-k="num"><i style={{ width: `${empty ? 0 : o * 100}%` }} /></span></li>)}
            </ol>
          )}
        </Scene>
        <p className="note">
          Your drawing shrinks to 8 by 8, passes through two convolution layers, and comes out as odds for each digit. It was trained for this page:
          {" "}{HELD_OUT.weights.toLocaleString("en")} weights, {HELD_OUT.right} of {HELD_OUT.of} unseen digits right. Lines show what decided the answer. Drag to turn it.
        </p>
      </div>
    </div>
  );
}
