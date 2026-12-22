/** A small road simulation. Distances are metres from the camera. */
type Kind = "car" | "motorcycle" | "bus" | "truck";
type Vehicle = { id: number; kind: Kind; lane: number; z: number; v: number; hue: string; trail: number[]; counted: boolean };

export type Reading = { inZone: number; crossed: Record<Kind, number>; speed: number };

const FAR = 92;
const NEAR = 13;
const LINE = 24;
const ZONE = [17, 78];
const LANES = 4;

/** Width in lanes, height as a share of width, length in metres. */
const SHAPE: Record<Kind, { w: number; h: number; len: number }> = {
  car: { w: 0.6, h: 0.78, len: 4.5 },
  motorcycle: { w: 0.24, h: 1.75, len: 2.2 },
  bus: { w: 0.76, h: 1.25, len: 11 },
  truck: { w: 0.72, h: 1.15, len: 8 },
};
const BOX: Record<Kind, string> = { car: "#8fc7ff", motorcycle: "#7fe3b0", bus: "#ffdd33", truck: "#ff9eaf" };
const PAINT = ["#f4f2ff", "#b9b3d9", "#7d74ad", "#e05f78", "#4f8fd6", "#d9c25a"];

/** Same thresholds as the density module in the repo. */
export const level = (n: number) => (n <= 4 ? "Low" : n === 5 ? "Medium" : n <= 13 ? "High" : "Jam");

export function createSim(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  let W = 0;
  let H = 0;
  let target = 9;
  let boxes = true;
  let family = "sans-serif";
  let id = 1;
  let vehicles: Vehicle[] = [];
  const crossed: Record<Kind, number> = { car: 0, motorcycle: 0, bus: 0, truck: 0 };

  const pickKind = (): Kind => {
    const r = Math.random();
    return r < 0.56 ? "car" : r < 0.8 ? "motorcycle" : r < 0.9 ? "bus" : "truck";
  };
  const add = (lane: number, z: number) =>
    vehicles.push({
      id: id++, kind: pickKind(), lane, z, v: 11,
      hue: PAINT[Math.floor(Math.random() * PAINT.length)], trail: [], counted: z <= LINE,
    });

  const lane = (n: number) => vehicles.filter((v) => v.lane === n).sort((a, b) => a.z - b.z);

  const spawn = () => {
    if (vehicles.length >= target) return;
    // Use the emptiest lane that has room at the far end.
    const open = Array.from({ length: LANES }, (_, n) => ({ n, back: Math.max(0, ...lane(n).map((v) => v.z)), count: lane(n).length }))
      .filter((l) => l.back < FAR - 14)
      .sort((a, b) => a.count - b.count || Math.random() - 0.5);
    if (open.length) add(open[0].n, FAR + Math.random() * 6);
  };

  const step = (dt: number) => {
    const cruise = Math.max(2.4, 17.5 - vehicles.length * 0.82);
    for (let n = 0; n < LANES; n++) {
      let ahead: Vehicle | null = null;
      for (const v of lane(n)) {
        let want = cruise * (v.kind === "bus" || v.kind === "truck" ? 0.88 : 1);
        if (ahead) {
          const gap = v.z - ahead.z - SHAPE[ahead.kind].len;
          want = Math.min(want, Math.max(0, (gap - 2.5) * 0.9));
        }
        v.v += (want - v.v) * Math.min(1, dt * 2.5);
        v.z -= v.v * dt;
        if (!v.counted && v.z <= LINE) {
          v.counted = true;
          crossed[v.kind]++;
        }
        v.trail.push(v.z);
        if (v.trail.length > 70) v.trail.shift();
        ahead = v;
      }
    }
    vehicles = vehicles.filter((v) => v.z > NEAR - 4);
    spawn();
  };

  const scale = (z: number) => NEAR / z;
  const horizon = () => H * 0.02;
  const half = () => Math.min(W * 0.62, H * 0.95);
  const yAt = (z: number) => horizon() + (H * 1.02 - horizon()) * scale(z);
  const xAt = (offset: number, z: number) => W / 2 + (offset / (LANES / 2)) * half() * scale(z);

  const quad = (x0: number, x1: number, z0: number, z1: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(xAt(x0, z0), yAt(z0));
    ctx.lineTo(xAt(x1, z0), yAt(z0));
    ctx.lineTo(xAt(x1, z1), yAt(z1));
    ctx.lineTo(xAt(x0, z1), yAt(z1));
    ctx.fill();
  };

  const vehicle = (v: Vehicle) => {
    const s = SHAPE[v.kind];
    const w = (s.w / (LANES / 2)) * half() * scale(v.z);
    const h = w * s.h;
    const x = xAt(v.lane - LANES / 2 + 0.5, v.z) - w / 2;
    const y = yAt(v.z) - h;
    const r = w * 0.14;
    const rect = (px: number, py: number, pw: number, ph: number, fill: string, radius = r) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(x + px * w, y + py * h, pw * w, ph * h, radius);
      ctx.fill();
    };
    rect(-0.06, 0.93, 1.12, 0.12, "rgba(0,0,0,.4)", h * 0.06);
    if (v.kind === "motorcycle") {
      rect(0.32, 0.55, 0.36, 0.45, "#0c0a1a");
      rect(0.14, 0.24, 0.72, 0.46, v.hue);
      rect(0.27, 0, 0.46, 0.27, "#f4f2ff", w * 0.2);
      rect(0.38, 0.58, 0.24, 0.1, "#fff3b8", w * 0.1);
    } else {
      rect(0.04, 0.82, 0.2, 0.18, "#0c0a1a");
      rect(0.76, 0.82, 0.2, 0.18, "#0c0a1a");
      if (v.kind === "car") {
        rect(0.12, 0, 0.76, 0.56, v.hue);
        rect(0.19, 0.08, 0.62, 0.34, "#2b2750");
        rect(0, 0.4, 1, 0.5, v.hue);
      } else {
        rect(0, 0, 1, 0.92, v.hue);
        rect(0.09, v.kind === "bus" ? 0.12 : 0.36, 0.82, v.kind === "bus" ? 0.42 : 0.28, "#2b2750");
      }
      rect(0.07, 0.62, 0.2, 0.12, "#fff3b8");
      rect(0.73, 0.62, 0.2, 0.12, "#fff3b8");
    }
    return { x, y, w, h };
  };

  const draw = () => {
    if (!W || !H) return;
    ctx.fillStyle = "#15122a";
    ctx.fillRect(0, 0, W, H);
    const out = NEAR - 3;
    quad(-LANES, LANES, 700, out, "#1d1938");
    quad(-LANES / 2 - 0.12, LANES / 2 + 0.12, 700, out, "#c9c3ee");
    quad(-LANES / 2 - 0.06, LANES / 2 + 0.06, 700, out, "#2d2850");
    for (let l = 1; l < LANES; l++) {
      for (let z = 10; z < 190; z += 9) quad(l - LANES / 2 - 0.025, l - LANES / 2 + 0.025, z + 4, z, "#7c74ad");
    }
    if (boxes) {
      quad(-LANES / 2, LANES / 2, ZONE[1], ZONE[0], "rgba(199,181,255,.13)");
      quad(-LANES / 2, LANES / 2, LINE + 0.25, LINE - 0.25, "#ffdd33");
    }

    // Farthest first, so nearer vehicles overlap those behind them.
    for (const v of [...vehicles].sort((a, b) => b.z - a.z)) {
      if (boxes && v.trail.length > 1) {
        const off = v.lane - LANES / 2 + 0.5;
        ctx.strokeStyle = "rgba(255,221,51,.55)";
        ctx.lineWidth = Math.max(1, 5 * scale(v.z));
        ctx.beginPath();
        v.trail.forEach((z, i) => (i ? ctx.lineTo(xAt(off, z), yAt(z)) : ctx.moveTo(xAt(off, z), yAt(z))));
        ctx.stroke();
      }
      const b = vehicle(v);
      if (!boxes) continue;
      const pad = 3;
      ctx.strokeStyle = BOX[v.kind];
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2);
      if (scale(v.z) > 0.27) {
        const text = b.w > 74 ? `${v.kind} ${v.id}, ${Math.round(v.v * 3.6)} km/h` : `${v.id}`;
        ctx.font = `600 13px ${family}`;
        const tw = ctx.measureText(text).width + 10;
        ctx.fillStyle = BOX[v.kind];
        ctx.fillRect(b.x - pad - 1, b.y - pad - 20, tw, 20);
        ctx.fillStyle = "#15122a";
        ctx.fillText(text, b.x - pad + 4, b.y - pad - 6);
      }
    }
  };

  const read = (): Reading => {
    const zone = vehicles.filter((v) => v.z >= ZONE[0] && v.z <= ZONE[1]);
    const mean = zone.length ? zone.reduce((t, v) => t + v.v, 0) / zone.length : 0;
    return { inZone: zone.length, crossed: { ...crossed }, speed: Math.round(mean * 3.6) };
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

  // Warm up so the first frame already shows a busy road.
  for (let i = 0; i < 700; i++) step(0.033);
  crossed.car = crossed.motorcycle = crossed.bus = crossed.truck = 0;
  resize();
  draw();

  return {
    step, draw, read, resize,
    setTarget: (n: number) => { target = n; },
    setBoxes: (on: boolean) => { boxes = on; },
  };
}
