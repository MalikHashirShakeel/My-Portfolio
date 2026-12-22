"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createRoadCanvas, type View } from "@/lib/roadcanvas";
import { calm } from "@/lib/look";
import { createSim, level, type Reading, type Sim } from "@/lib/traffic";
import Seg from "../Seg";
import type { RoadProps, Shot, Sky } from "../three/road";
import Scene from "../three/Scene";

const load = () => import("../three/road");
const empty: Reading = { inZone: 0, crossed: 0, speed: 0 };
const shots = [{ id: "camera", label: "Camera" }, { id: "above", label: "From above" }, { id: "follow", label: "Follow" }] as const;
const skies = [{ id: "day", label: "Day" }, { id: "night", label: "Night" }, { id: "rain", label: "Rain" }] as const;

const HISTORY = 60;
const TOP = 20;

export default function TrafficDemo() {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const layer = useRef<ReturnType<typeof createRoadCanvas>>(null);
  const [sim, setSim] = useState<Sim | null>(null);
  const [reading, setReading] = useState<Reading>(empty);
  const [past, setPast] = useState<number[]>([]);
  const [target, setTarget] = useState(9);
  const [tracking, setTracking] = useState(true);
  const [broken, setBroken] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  // "wait" keeps room for the 3D controls, so the page does not move later.
  const [mode, setMode] = useState<"wait" | "solid" | "flat">("wait");
  const solid = mode === "solid";
  const [shot, setShot] = useState<Shot>("camera");
  const [sky, setSky] = useState<Sky>("day");
  const [follow, setFollow] = useState<number | null>(null);

  // Building the road takes real work, so it waits until it is nearly in view.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      const made = createSim();
      if (calm()) setPlaying(false);
      setSim(made);
      setReading(made.read());
    }, { rootMargin: "700px" });
    const seen = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    near.observe(el);
    seen.observe(el);
    return () => {
      near.disconnect();
      seen.disconnect();
    };
  }, []);

  // The flat canvas: the whole road without WebGL, only the tracking with it.
  useEffect(() => {
    const el = canvas.current;
    if (!el || !sim) return;
    layer.current ??= createRoadCanvas(el);
    const flat = () => !solid && layer.current?.draw(sim.vehicles(), tracking, null);
    const refit = () => {
      layer.current?.resize();
      flat();
    };
    const recolor = () => {
      layer.current?.colors();
      flat();
    };
    const sized = new ResizeObserver(refit);
    sized.observe(el);
    addEventListener("look", recolor);
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      if (!document.hidden) sim.step(Math.min((now - last) / 1000, 0.05));
      last = now;
      flat();
      frame = requestAnimationFrame(loop);
    };
    flat();
    if (!solid && playing && visible) frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      removeEventListener("look", recolor);
    };
  }, [sim, solid, playing, visible, tracking]);

  useEffect(() => {
    if (!sim || !playing || !visible) return;
    let beat = 0;
    const timer = setInterval(() => {
      const now = sim.read();
      setReading(now);
      if (beat++ % 4 === 0) setPast((p) => [...p, now.inZone].slice(-HISTORY));
    }, 250);
    return () => clearInterval(timer);
  }, [sim, playing, visible]);

  const scene = useMemo<RoadProps | null>(
    () => sim && {
      sim, shot, sky, playing, tracking, follow,
      onDraw: (view: View) => layer.current?.draw(sim.vehicles(), tracking, view),
      onPick: (id: number) => {
        setFollow(id);
        setShot("follow");
      },
    },
    [sim, shot, sky, playing, tracking, follow],
  );

  /** While paused, let the road settle so the change can be seen. */
  const settle = () => {
    if (!sim || playing) return;
    for (let i = 0; i < 600; i++) sim.step(0.033);
    setReading(sim.read());
    if (!solid) layer.current?.draw(sim.vehicles(), tracking, null);
  };
  const changeTarget = (n: number) => {
    setTarget(n);
    sim?.setTarget(n);
    settle();
  };
  const changeSky = (next: Sky) => {
    setSky(next);
    sim?.setWet(next === "rain");
  };
  const breakDown = (on: boolean) => {
    setBroken(on);
    sim?.setBreakdown(on);
    settle();
  };

  const state = level(reading.inZone);
  const x = (i: number) => ((HISTORY - past.length + i) / (HISTORY - 1)) * 200;
  const y = (n: number) => 48 - (Math.min(n, TOP) / TOP) * 46;

  return (
    <div className="road">
      <div className="road-view" ref={host}>
        <Scene<RoadProps> load={load} props={scene} steps={4} label="Building the road" className="road-stage" onState={(ready) => setMode(ready ? "solid" : "flat")}>
          <canvas ref={canvas} className="road-flat" role="img" aria-label="Simulated road with vehicles driving towards the camera, each boxed and labelled with an ID and speed" />
        </Scene>
      </div>
      <div className="wrap road-hud">
        <div className="road-card">
          <dl className="road-read">
            <div data-level={state}><dt>Congestion</dt><dd data-testid="level">{state}</dd></div>
            <div><dt>In the zone</dt><dd>{reading.inZone}</dd></div>
            <div><dt>Average speed</dt><dd>{reading.speed}<small> km/h</small></dd></div>
            <div><dt>Crossed the line</dt><dd data-testid="crossed">{reading.crossed}</dd></div>
          </dl>
          <figure className="road-chart">
            <svg viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true">
              <path className="road-limit" d={`M0 ${y(13)}H200`} />
              {past.length > 1 && <path className="road-line" d={past.map((n, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(n).toFixed(1)}`).join("")} />}
            </svg>
            <figcaption>Vehicles in the zone, last minute. Above the dashed line is a jam.</figcaption>
          </figure>
        </div>
        <div className="road-card road-ctl">
          {mode !== "flat" && <Seg<Shot> label="View" disabled={!solid} options={shots} value={shot} onChange={(s) => { setShot(s); setFollow(null); }} />}
          {mode !== "flat" && <Seg<Sky> label="Weather and light" disabled={!solid} options={skies} value={sky} onChange={changeSky} />}
          <label className="road-slide">
            <span>Traffic</span>
            <input type="range" min={2} max={TOP} value={target} onChange={(e) => changeTarget(Number(e.target.value))} />
          </label>
          <label className="check">
            <input type="checkbox" checked={broken} onChange={(e) => breakDown(e.target.checked)} />
            Broken-down car
          </label>
          <label className="check" data-testid="tracking">
            <input type="checkbox" checked={tracking} onChange={(e) => setTracking(e.target.checked)} />
            Show tracking
          </label>
          <button type="button" className="btn btn-s btn-inv" onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>
          {mode !== "flat" && <p className="road-tip">{shot === "above" ? "Seen from above, distance is even, so speed can be measured." : "Click a vehicle to follow it."}</p>}
        </div>
      </div>
    </div>
  );
}
