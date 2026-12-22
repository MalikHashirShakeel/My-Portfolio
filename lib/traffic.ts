/** A small road simulation. `z` is metres from the camera; `x` is the lane position. */
export type VehicleKind = "car" | "motorcycle" | "bus" | "truck";
export type Vehicle = {
  id: number; kind: VehicleKind; lane: number; x: number; z: number; v: number;
  paint: number; trail: { x: number; z: number }[]; counted: boolean; stalled: boolean;
};

export type Reading = { inZone: number; crossed: number; speed: number };

export const FAR = 92;
export const NEAR = 13;
export const LINE = 24;
export const ZONE = [17, 78] as const;
export const LANES = 4;
const STALL_AT = 36;

/** Width in lanes, height as a share of width, length in metres. */
export const SHAPE: Record<VehicleKind, { w: number; h: number; len: number }> = {
  car: { w: 0.6, h: 0.78, len: 4.5 },
  motorcycle: { w: 0.24, h: 1.75, len: 2.2 },
  bus: { w: 0.76, h: 1.25, len: 11 },
  truck: { w: 0.72, h: 1.15, len: 8 },
};

/** Same thresholds as the density module in the repo. */
export const level = (n: number) => (n <= 4 ? "Low" : n === 5 ? "Medium" : n <= 13 ? "High" : "Jam");

export function createSim() {
  let target = 9;
  let grip = 1;
  let id = 1;
  let crossed = 0;
  let vehicles: Vehicle[] = [];

  const pickKind = (): VehicleKind => {
    const r = Math.random();
    return r < 0.56 ? "car" : r < 0.8 ? "motorcycle" : r < 0.9 ? "bus" : "truck";
  };
  const add = (lane: number, z: number, kind = pickKind(), stalled = false) =>
    vehicles.push({
      id: id++, kind, lane, x: lane, z, v: stalled ? 0 : 11,
      paint: Math.floor(Math.random() * 6), trail: [], counted: z <= LINE, stalled,
    });
  const inLane = (n: number) => vehicles.filter((v) => v.lane === n).sort((a, b) => a.z - b.z);

  const spawn = () => {
    if (vehicles.length >= target) return;
    // Use the emptiest lane that has room at the far end.
    const open = Array.from({ length: LANES }, (_, n) => {
      const list = inLane(n);
      return { n, back: Math.max(0, ...list.map((v) => v.z)), count: list.length };
    })
      .filter((l) => l.back < FAR - 14)
      .sort((a, b) => a.count - b.count || Math.random() - 0.5);
    if (open.length) add(open[0].n, FAR + Math.random() * 6);
  };

  /** Steer round a breakdown when a neighbouring lane has room. */
  const goRound = (v: Vehicle) => {
    for (const n of [v.lane - 1, v.lane + 1]) {
      if (n < 0 || n >= LANES) continue;
      const clear = vehicles.every(
        (o) => o.lane !== n || o.z - v.z > SHAPE[v.kind].len + 5 || v.z - o.z > SHAPE[o.kind].len + 4,
      );
      if (clear) {
        v.lane = n;
        return;
      }
    }
  };

  const step = (dt: number) => {
    const cruise = Math.max(2.4, 17.5 - vehicles.length * 0.82) * grip;
    for (let n = 0; n < LANES; n++) {
      let ahead: Vehicle | null = null;
      for (const v of inLane(n)) {
        let want = v.stalled ? 0 : cruise * (v.kind === "bus" || v.kind === "truck" ? 0.88 : 1);
        if (ahead) {
          const gap = v.z - ahead.z - SHAPE[ahead.kind].len;
          want = Math.min(want, Math.max(0, (gap - 2.5) * 0.9));
          if (ahead.stalled && gap < 22) goRound(v);
        }
        v.v += (want - v.v) * Math.min(1, dt * 2.5);
        v.z -= v.v * dt;
        v.x += (v.lane - v.x) * Math.min(1, dt * 1.8);
        if (!v.counted && v.z <= LINE) {
          v.counted = true;
          crossed++;
        }
        v.trail.push({ x: v.x, z: v.z });
        if (v.trail.length > 70) v.trail.shift();
        ahead = v;
      }
    }
    vehicles = vehicles.filter((v) => v.z > NEAR - 4);
    spawn();
  };

  // Warm up so the first frame already shows a busy road.
  for (let i = 0; i < 700; i++) step(0.033);
  crossed = 0;

  return {
    step,
    vehicles: () => vehicles,
    read(): Reading {
      const zone = vehicles.filter((v) => v.z >= ZONE[0] && v.z <= ZONE[1]);
      const mean = zone.length ? zone.reduce((t, v) => t + v.v, 0) / zone.length : 0;
      return { inZone: zone.length, crossed, speed: Math.round(mean * 3.6) };
    },
    setTarget: (n: number) => void (target = n),
    /** Wet roads slow everyone down. */
    setWet: (wet: boolean) => void (grip = wet ? 0.68 : 1),
    setBreakdown(on: boolean) {
      vehicles = vehicles.filter((v) => !v.stalled && !(on && v.lane === 1 && Math.abs(v.z - STALL_AT) < 13));
      if (on) add(1, STALL_AT, "car", true);
    },
  };
}
export type Sim = ReturnType<typeof createSim>;
