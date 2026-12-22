"use client";

import { useEffect, useRef, useState } from "react";
import { createSim, level, type Reading } from "@/lib/traffic";

const empty: Reading = { inZone: 0, crossed: { car: 0, motorcycle: 0, bus: 0, truck: 0 }, speed: 0 };

export default function TrafficDemo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sim = useRef<ReturnType<typeof createSim> | null>(null);
  const [reading, setReading] = useState<Reading>(empty);
  const [target, setTarget] = useState(9);
  const [boxes, setBoxes] = useState(true);
  const [playing, setPlaying] = useState(true);
  const playRef = useRef(true);
  const targetRef = useRef(9);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let s: ReturnType<typeof createSim> = null;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = false;
    let frame = 0;
    let last = 0;
    let shown = 0;

    const loop = (now: number) => {
      if (!s) return;
      // Long gaps (tab switches) are clamped so vehicles never jump.
      s.step(Math.min((now - last) / 1000, 0.05));
      last = now;
      s.draw();
      if (now - shown > 250) {
        shown = now;
        setReading(s.read());
      }
      frame = requestAnimationFrame(loop);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (s && visible && playRef.current && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    };

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const sized = new ResizeObserver(() => {
      s?.resize();
      s?.draw();
    });
    // Building the road takes real work, so it waits until it is nearly in view.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        s = createSim(el);
        if (!s) return;
        sim.current = s;
        s.setTarget(targetRef.current);
        if (still) {
          playRef.current = false;
          setPlaying(false);
        }
        setReading(s.read());
        sized.observe(el);
        sync();
      },
      { rootMargin: "700px" },
    );
    near.observe(el);
    seen.observe(el);
    document.addEventListener("visibilitychange", sync);
    el.addEventListener("sim:sync", sync);

    return () => {
      cancelAnimationFrame(frame);
      near.disconnect();
      seen.disconnect();
      sized.disconnect();
      document.removeEventListener("visibilitychange", sync);
      el.removeEventListener("sim:sync", sync);
      sim.current = null;
    };
  }, []);

  const togglePlay = () => {
    playRef.current = !playRef.current;
    setPlaying(playRef.current);
    canvas.current?.dispatchEvent(new Event("sim:sync"));
  };

  const changeTarget = (n: number) => {
    setTarget(n);
    targetRef.current = n;
    const s = sim.current;
    if (!s) return;
    s.setTarget(n);
    if (!playRef.current) {
      // Paused: settle the road at the new volume, then show that frame.
      for (let i = 0; i < 600; i++) s.step(0.033);
      s.draw();
      setReading(s.read());
    }
  };

  const changeBoxes = (on: boolean) => {
    setBoxes(on);
    sim.current?.setBoxes(on);
    sim.current?.draw();
  };

  const state = level(reading.inZone);
  const total = Object.values(reading.crossed).reduce((a, b) => a + b, 0);

  return (
    <div className="road">
      <canvas ref={canvas} role="img" aria-label="Simulated road with vehicles driving towards the camera, each boxed and labelled with an ID and speed" />
      <div className="wrap road-hud">
        <dl className="road-read">
          <div data-level={state}><dt>Congestion</dt><dd data-testid="level">{state}</dd></div>
          <div><dt>In the zone</dt><dd>{reading.inZone}</dd></div>
          <div><dt>Average speed</dt><dd>{reading.speed}<small> km/h</small></dd></div>
          <div><dt>Crossed the line</dt><dd data-testid="crossed">{total}</dd></div>
        </dl>
        <div className="road-ctl">
          <label className="road-slide">
            <span>Traffic</span>
            <input type="range" min={2} max={20} value={target} onChange={(e) => changeTarget(Number(e.target.value))} />
          </label>
          <label className="check">
            <input type="checkbox" checked={boxes} onChange={(e) => changeBoxes(e.target.checked)} />
            Show tracking
          </label>
          <button type="button" className="btn btn-s btn-inv" onClick={togglePlay}>{playing ? "Pause" : "Play"}</button>
        </div>
      </div>
    </div>
  );
}
