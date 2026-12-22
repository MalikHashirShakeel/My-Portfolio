"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLook } from "@/lib/look";
import { NO_GL, type SceneHandle, type SceneModule } from "./types";

/** Set once a scene finds there is no WebGL, so the rest skip the download. */
let noGl = false;

const KINDS = ["name", "org", "skill", "num", "date"];

/**
 * Loads a 3D scene when it is nearly in view, shows real progress while it
 * builds, and keeps the fallback if 3D is off, unsupported or fails.
 */
export default function Scene<P>({ load, props, steps, label, className = "", idle = false, onState, children }: {
  load: () => Promise<SceneModule<P>>;
  /** Null until the scene's inputs are ready. */
  props: P | null;
  steps: number;
  label: string;
  className?: string;
  /** Wait for the page to finish loading first. */
  idle?: boolean;
  onState?: (ready: boolean) => void;
  children?: ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<SceneHandle<P> | null>(null);
  const latest = useRef({ props, load, onState });
  const [state, setState] = useState<"waiting" | "loading" | "ready" | "off">("waiting");
  const [done, setDone] = useState(0);
  const { depth } = useLook();
  const has = props !== null;

  useEffect(() => {
    latest.current = { props, load, onState };
    if (props !== null) handle.current?.update(props);
  });

  useEffect(() => {
    const el = host.current;
    if (!el || !has || depth === "off") return;
    let gone = false;
    const fail = () => {
      if (gone) return;
      handle.current?.dispose();
      handle.current = null;
      el.querySelectorAll(".gl, .gl-text").forEach((c) => c.remove());
      setState("off");
      latest.current.onState?.(false);
    };
    const begin = async () => {
      if (gone) return;
      if (noGl || !("WebGL2RenderingContext" in window)) return fail();
      setState("loading");
      setDone(0);
      try {
        const scene = await latest.current.load();
        await new Promise((done) => setTimeout(done));
        if (gone) return;
        const made = await scene.create(el, latest.current.props as P, (n) => !gone && setDone(n + 1));
        if (gone) return made.dispose();
        handle.current = made;
        made.update(latest.current.props as P);
        setState("ready");
        latest.current.onState?.(true);
      } catch (error) {
        if (error instanceof Error && error.message === NO_GL) noGl = true;
        console.info("3D scene unavailable:", error);
        fail();
      }
    };
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        if (!idle) return void begin();
        // Text and images first; the scene follows when the page is quiet.
        const go = () => ("requestIdleCallback" in window ? requestIdleCallback(begin, { timeout: 1200 }) : setTimeout(begin, 200));
        if (document.readyState === "complete") go();
        else addEventListener("load", go, { once: true });
      },
      { rootMargin: "500px" },
    );
    near.observe(el);
    el.addEventListener("gl:lost", fail);
    return () => {
      gone = true;
      near.disconnect();
      el.removeEventListener("gl:lost", fail);
      handle.current?.dispose();
      handle.current = null;
      setState("waiting");
      latest.current.onState?.(false);
    };
  }, [has, depth, idle]);

  const share = done / (steps + 1);
  return (
    <div ref={host} className={`scene ${className}`} data-state={depth === "off" ? "off" : state}>
      {children}
      {state === "loading" && depth === "on" && (
        <div className="loader" role="status">
          <span className="loader-bars" aria-hidden="true">
            {KINDS.map((k, i) => (
              <i key={k} data-k={k} style={{ "--fill": Math.max(0, Math.min(1, share * KINDS.length - i)) } as React.CSSProperties} />
            ))}
          </span>
          {label}
        </div>
      )}
    </div>
  );
}
