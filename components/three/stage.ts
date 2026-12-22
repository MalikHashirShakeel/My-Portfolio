import {
  Color, DirectionalLight, HemisphereLight, Material, Mesh, NoToneMapping, Object3D, PerspectiveCamera, Raycaster,
  Scene, Texture, Vector2, Vector3, WebGLRenderer,
} from "three";
import { rgb } from "@/lib/color";
import { calm } from "@/lib/look";
import { NO_GL } from "./types";

export const tone = (variable: string, into = new Color()) => {
  const [r, g, b] = rgb(variable);
  return into.setRGB(r / 255, g / 255, b / 255, "srgb");
};

/** Lets the browser paint between heavy steps, so building never freezes the page. */
export const breathe = () => new Promise<void>((done) => setTimeout(done));

/**
 * One canvas with a camera, lights and a render loop that only runs while
 * the canvas is on screen and something is moving.
 */
export function createStage(host: HTMLElement, options: {
  fov?: number;
  onResize?: (w: number, h: number) => void;
  /** Return true to keep animating. */
  onFrame: (dt: number, time: number) => boolean;
  onColors?: () => void;
}) {
  const canvas = document.createElement("canvas");
  canvas.className = "gl";
  canvas.setAttribute("aria-hidden", "true");
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "low-power" });
  // The caller shows its flat version instead.
  if (!context) throw new Error(NO_GL);
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.toneMapping = NoToneMapping;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.6 : 2));
  host.prepend(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(options.fov ?? 35, 1, 0.1, 400);
  const sky = new HemisphereLight(0xffffff, 0x9fb4ba, 2.1);
  const sun = new DirectionalLight(0xffffff, 2.2);
  sun.position.set(3, 6, 5);
  scene.add(sky, sun);

  let frame = 0;
  let last = 0;
  let time = 0;
  let visible = false;
  let dead = false;
  let size = { w: 1, h: 1 };

  // Weak graphics chips get fewer pixels instead of a slideshow.
  let slow = 0;
  const pace = (ms: number) => {
    slow = ms > 26 && ms < 400 ? slow + 1 : Math.max(0, slow - 1);
    const ratio = renderer.getPixelRatio();
    if (slow < 45 || ratio <= 1) return;
    slow = 0;
    renderer.setPixelRatio(Math.max(1, ratio * 0.75));
  };

  const loop = (now: number) => {
    frame = 0;
    if (dead) return;
    pace(now - last);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;
    const more = options.onFrame(dt, time);
    renderer.render(scene, camera);
    if (more && visible && !document.hidden) frame = requestAnimationFrame(loop);
  };
  /** Ask for a frame. Safe to call as often as you like. */
  const wake = () => {
    if (frame || dead || !visible || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    size = { w, h };
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    options.onResize?.(w, h);
    camera.updateProjectionMatrix();
    wake();
  };
  const sized = new ResizeObserver(resize);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
    else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });
  const colors = () => {
    options.onColors?.();
    wake();
  };
  const lost = (e: Event) => {
    e.preventDefault();
    host.dispatchEvent(new Event("gl:lost"));
  };
  const back = () => {
    if (!document.hidden) wake();
  };
  canvas.addEventListener("webglcontextlost", lost);

  const ray = new Raycaster();
  const at = new Vector2();
  const v = new Vector3();

  return {
    canvas, renderer, scene, camera, sky, sun, wake,
    size: () => size,
    /** Call once the scene is fully built. */
    start() {
      addEventListener("look", colors);
      document.addEventListener("visibilitychange", back);
      resize();
      sized.observe(host);
      seen.observe(host);
    },
    /** First object under a pointer position. */
    hit(e: { clientX: number; clientY: number }, objects: Object3D[]) {
      const box = canvas.getBoundingClientRect();
      at.set(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1);
      ray.setFromCamera(at, camera);
      return ray.intersectObjects(objects, true)[0];
    },
    /** World position to canvas pixels, or null when behind the camera. */
    project(x: number, y: number, z: number) {
      v.set(x, y, z).project(camera);
      if (v.z > 1) return null;
      return { x: ((v.x + 1) / 2) * size.w, y: ((1 - v.y) / 2) * size.h };
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(frame);
      sized.disconnect();
      seen.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      removeEventListener("look", colors);
      document.removeEventListener("visibilitychange", back);
      scene.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat() as Material[]) {
          for (const value of Object.values(m)) if (value instanceof Texture) value.dispose();
          m.dispose();
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
export type Stage = ReturnType<typeof createStage>;

/**
 * Drag to spin, with a little momentum. Vertical swipes on touch screens
 * still scroll the page, because the host sets `touch-action: pan-y`.
 */
export function createSpin(host: HTMLElement, wake: () => void, onTap: (e: PointerEvent) => void) {
  const spin = { x: 0, y: 0, vx: 0, vy: 0, held: false };
  let start = { x: 0, y: 0 };
  let from = { x: 0, y: 0 };
  let moved = 0;
  const down = (e: PointerEvent) => {
    if (e.button || (e.target as HTMLElement).closest("button, a, input, label")) return;
    spin.held = true;
    moved = 0;
    start = from = { x: e.clientX, y: e.clientY };
    spin.vx = spin.vy = 0;
    wake();
  };
  const move = (e: PointerEvent) => {
    if (!spin.held) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    from = { x: e.clientX, y: e.clientY };
    moved = Math.max(moved, Math.hypot(e.clientX - start.x, e.clientY - start.y));
    if (moved < 5) return;
    if (!host.hasPointerCapture(e.pointerId)) host.setPointerCapture(e.pointerId);
    spin.vy = dx * 0.4;
    spin.vx = dy * 0.4;
    spin.y += dx * 0.008;
    spin.x = Math.max(-0.7, Math.min(0.7, spin.x + dy * 0.006));
    wake();
  };
  const up = (e: PointerEvent) => {
    if (!spin.held) return;
    spin.held = false;
    if (e.type === "pointerup" && moved < 6) onTap(e);
    if (calm()) spin.vx = spin.vy = 0;
    wake();
  };
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerup", up);
  host.addEventListener("pointercancel", up);
  return {
    spin,
    /** Advance the momentum. Returns true while it is still turning. */
    glide(dt: number) {
      if (spin.held) return true;
      spin.y += spin.vy * dt;
      spin.x = Math.max(-0.7, Math.min(0.7, spin.x + spin.vx * dt * 0.4));
      const keep = Math.exp(-dt * 3);
      spin.vx *= keep;
      spin.vy *= keep;
      return Math.abs(spin.vy) + Math.abs(spin.vx) > 0.01;
    },
    dispose() {
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("pointercancel", up);
    },
  };
}
