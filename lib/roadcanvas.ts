import { css } from "./color";
import { LANES, LINE, NEAR, SHAPE, ZONE, type Vehicle, type VehicleKind } from "./traffic";

export const BOX: Record<VehicleKind, string> = { car: "--org", motorcycle: "--skill", bus: "--num", truck: "--name" };
export const PAINT = ["#f2f6f6", "#a9bcc1", "#5d7f88", "#e0664f", "#3f8fc4", "#dcb54a"];

type Point = { x: number; y: number };
export type Box = { x: number; y: number; w: number; h: number };
/** How a 3D scene tells the overlay where things are on screen. */
export type View = { box: (v: Vehicle) => Box | null; ground: (lane: number, z: number) => Point | null; labels: boolean };

/**
 * Draws on a 2D canvas. On its own it paints the whole road, which is what
 * visitors without WebGL see. Given a 3D view, it only adds the tracking.
 */
export function createRoadCanvas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  let W = 0;
  let H = 0;
  let family = "sans-serif";
  let tone: Record<string, string> = {};

  const colors = () => {
    tone = Object.fromEntries(["--deep", "--road", "--name", "--org", "--skill", "--num", "--date", "--ink"].map((n) => [n, css(n)]));
  };
  const scale = (z: number) => NEAR / z;
  const half = () => Math.min(W * 0.62, H * 0.95);
  const yAt = (z: number) => H * 0.02 + H * scale(z);
  const xAt = (offset: number, z: number) => W / 2 + (offset / (LANES / 2)) * half() * scale(z);
  const flat: View = {
    ground: (lane, z) => ({ x: xAt(lane - LANES / 2 + 0.5, z), y: yAt(z) }),
    box: () => null,
    labels: true,
  };

  const quad = (x0: number, x1: number, z0: number, z1: number, fill: string, alpha = 1) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(xAt(x0, z0), yAt(z0));
    ctx.lineTo(xAt(x1, z0), yAt(z0));
    ctx.lineTo(xAt(x1, z1), yAt(z1));
    ctx.lineTo(xAt(x0, z1), yAt(z1));
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  const vehicle = (v: Vehicle): Box => {
    const s = SHAPE[v.kind];
    const hue = PAINT[v.paint];
    const w = (s.w / (LANES / 2)) * half() * scale(v.z);
    const h = w * s.h;
    const x = xAt(v.x - LANES / 2 + 0.5, v.z) - w / 2;
    const y = yAt(v.z) - h;
    const rect = (px: number, py: number, pw: number, ph: number, fill: string, radius = w * 0.14) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(x + px * w, y + py * h, pw * w, ph * h, radius);
      ctx.fill();
    };
    rect(-0.06, 0.93, 1.12, 0.12, "rgba(0,0,0,.4)", h * 0.06);
    if (v.kind === "motorcycle") {
      rect(0.32, 0.55, 0.36, 0.45, "#05080a");
      rect(0.14, 0.24, 0.72, 0.46, hue);
      rect(0.27, 0, 0.46, 0.27, "#f2f6f6", w * 0.2);
      rect(0.38, 0.58, 0.24, 0.1, "#fff3b8", w * 0.1);
    } else {
      rect(0.04, 0.82, 0.2, 0.18, "#05080a");
      rect(0.76, 0.82, 0.2, 0.18, "#05080a");
      if (v.kind === "car") {
        rect(0.12, 0, 0.76, 0.56, hue);
        rect(0.19, 0.08, 0.62, 0.34, "#1c3138");
        rect(0, 0.4, 1, 0.5, hue);
      } else {
        rect(0, 0, 1, 0.92, hue);
        rect(0.09, v.kind === "bus" ? 0.12 : 0.36, 0.82, v.kind === "bus" ? 0.42 : 0.28, "#1c3138");
      }
      rect(0.07, 0.62, 0.2, 0.12, "#fff3b8");
      rect(0.73, 0.62, 0.2, 0.12, "#fff3b8");
    }
    return { x, y, w, h };
  };

  const path = (points: (Point | null)[]) => {
    ctx.beginPath();
    let on = false;
    for (const p of points) {
      if (!p) { on = false; continue; }
      if (on) ctx.lineTo(p.x, p.y);
      else ctx.moveTo(p.x, p.y);
      on = true;
    }
  };

  const track = (v: Vehicle, b: Box, view: View) => {
    const pad = 3;
    ctx.strokeStyle = tone[BOX[v.kind]];
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2);
    if (b.w < 26 && b.h < 26) return;
    const long = view.labels && b.w > 74;
    const text = v.stalled ? (long ? `${v.kind} ${v.id}, stopped` : "stopped") : long ? `${v.kind} ${v.id}, ${Math.round(v.v * 3.6)} km/h` : `${v.id}`;
    ctx.font = `600 13px ${family}`;
    const tw = ctx.measureText(text).width + 10;
    ctx.fillStyle = tone[BOX[v.kind]];
    ctx.fillRect(b.x - pad - 1, b.y - pad - 20, tw, 20);
    ctx.fillStyle = tone["--ink"];
    ctx.fillText(text, b.x - pad + 4, b.y - pad - 6);
  };

  const draw = (vehicles: Vehicle[], tracking: boolean, view: View | null) => {
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);
    if (!view) {
      const out = NEAR - 3;
      ctx.fillStyle = tone["--deep"];
      ctx.fillRect(0, 0, W, H);
      quad(-LANES, LANES, 700, out, tone["--road"], 0.5);
      quad(-LANES / 2 - 0.12, LANES / 2 + 0.12, 700, out, "#dfeaec");
      quad(-LANES / 2 - 0.06, LANES / 2 + 0.06, 700, out, tone["--road"]);
      for (let l = 1; l < LANES; l++) {
        for (let z = 10; z < 190; z += 9) quad(l - LANES / 2 - 0.025, l - LANES / 2 + 0.025, z + 4, z, "#dfeaec", 0.6);
      }
      if (tracking) {
        quad(-LANES / 2, LANES / 2, ZONE[1], ZONE[0], tone["--date"], 0.14);
        quad(-LANES / 2, LANES / 2, LINE + 0.25, LINE - 0.25, tone["--num"]);
      }
    }
    // Farthest first, so nearer vehicles overlap those behind them.
    for (const v of [...vehicles].sort((a, b) => b.z - a.z)) {
      if (tracking && v.trail.length > 1) {
        ctx.globalAlpha = 0.55;
        ctx.strokeStyle = tone["--num"];
        ctx.lineWidth = view ? 2 : Math.max(1, 5 * scale(v.z));
        path(v.trail.map((t) => (view ?? flat).ground(t.x, t.z)));
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      const box = view ? view.box(v) : vehicle(v);
      if (box && tracking) track(v, box, view ?? flat);
    }
  };

  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    family = getComputedStyle(canvas).fontFamily;
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * ratio);
    canvas.height = Math.round(H * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  colors();
  resize();
  return { draw, resize, colors };
}
