import { BufferAttribute, BufferGeometry, Color, Group, LineBasicMaterial, LineSegments, Mesh, MeshStandardMaterial, SphereGeometry, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { css } from "@/lib/color";
import { calm } from "@/lib/look";
import { breathe, createSpin, createStage, tone } from "./stage";
import type { SceneModule } from "./types";

export type GlobeNode = { id: string; label: string; links: string[] };
export type GlobeProps = {
  /** Places sit on the inner shell, skills on the outer one. */
  places: GlobeNode[]; skills: GlobeNode[]; lit: Set<string>; picked: string | null; onPick: (id: string) => void;
};

type Ball = { id: string; label: string; place: boolean; at: Vector3; mesh: Mesh; mat: MeshStandardMaterial; size: number; glow: number; sx: number; sy: number; depth: number };

export const create: SceneModule<GlobeProps>["create"] = async (host, first, step) => {
  let props = first;
  const world = new Group();
  const balls: Ball[] = [];
  const text = document.createElement("canvas");
  text.className = "gl-text";
  text.setAttribute("aria-hidden", "true");
  const pen = text.getContext("2d")!;
  let family = "sans-serif";
  let shades = { text: "", bg: "", place: "", skill: "", ink: "", soft: "" };
  const placeColor = new Color();
  const skillColor = new Color();
  const offColor = new Color();
  const v = new Vector3();
  let hover: string | null = null;
  let aim: number | null = null;

  const paint = () => {
    tone("--org", placeColor);
    tone("--skill", skillColor);
    tone("--faint", offColor);
    tone("--edge", (lines.material as LineBasicMaterial).color);
    tone("--text", (hotLines.material as LineBasicMaterial).color);
    shades = { text: css("--text"), bg: css("--bg"), place: css("--org"), skill: css("--skill"), ink: css("--ink"), soft: css("--soft") };
    family = getComputedStyle(host).fontFamily;
  };

  const drawText = () => {
    const { w, h } = stage.size();
    const ratio = stage.renderer.getPixelRatio();
    if (text.width !== Math.round(w * ratio) || text.height !== Math.round(h * ratio)) {
      text.width = Math.round(w * ratio);
      text.height = Math.round(h * ratio);
    }
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.clearRect(0, 0, w, h);
    pen.textBaseline = "middle";
    pen.textAlign = "center";
    const any = props.lit.size > 0;
    // Nearest names win; a name that would overlap one already drawn is skipped.
    const taken: [number, number, number, number][] = [];
    const order = [...balls].sort((a, b) => rank(b) - rank(a) || b.depth - a.depth);
    for (const b of order) {
      const lit = props.lit.has(b.id) || hover === b.id;
      if (!lit && (any || b.depth < 0.2) && !(b.place && b.depth > 0)) continue;
      pen.font = `${lit || b.place ? 700 : 600} ${b.place ? 14 : 13}px ${family}`;
      const tw = pen.measureText(b.label).width + 14;
      const x = Math.min(Math.max(b.sx, tw / 2 + 4), w - tw / 2 - 4);
      const y = b.sy + (b.place ? 24 : 19);
      const spot: [number, number, number, number] = [x - tw / 2, y - 12, x + tw / 2, y + 12];
      if (b.id !== props.picked && b.id !== hover && taken.some((t) => spot[0] < t[2] && spot[2] > t[0] && spot[1] < t[3] && spot[3] > t[1])) continue;
      taken.push(spot);
      pen.globalAlpha = lit ? 1 : 0.9;
      pen.fillStyle = lit ? (b.place ? shades.place : shades.skill) : shades.bg;
      pen.beginPath();
      pen.roundRect(spot[0], spot[1], tw, 24, 5);
      pen.fill();
      pen.fillStyle = lit ? shades.ink : b.place ? shades.text : shades.soft;
      pen.fillText(b.label, x, y + 1);
      pen.globalAlpha = 1;
    }
  };
  const rank = (b: Ball) => (b.id === props.picked ? 4 : b.id === hover ? 3 : props.lit.has(b.id) ? 2 : b.place ? 1 : 0);

  const stage = createStage(host, {
    fov: 32,
    onColors: () => {
      paint();
      relink();
    },
    onResize: (w, h) => {
      const fit = Math.max(4.3, 4.9 / (w / h));
      stage.camera.position.set(0, 0, fit / 2 / Math.tan((16 * Math.PI) / 180) + 0.9);
    },
    onFrame: (dt) => {
      const quiet = calm();
      const ease = quiet ? 1 : 1 - Math.exp(-dt * 6);
      const turning = turn.glide(dt);
      if (turn.spin.held) aim = null;
      let seeking = false;
      if (aim !== null) {
        // Shortest way round to the picked node.
        const gap = Math.atan2(Math.sin(aim - turn.spin.y), Math.cos(aim - turn.spin.y));
        turn.spin.y += gap * ease * 0.7;
        seeking = Math.abs(gap) > 0.01;
        if (!seeking) aim = null;
      } else if (!quiet && !props.picked && !turn.spin.held && !hover) {
        turn.spin.y += dt * 0.12;
      }
      world.rotation.set(turn.spin.x, turn.spin.y, 0);
      world.updateMatrixWorld();
      let settling = false;
      const any = props.lit.size > 0;
      for (const b of balls) {
        const goal = props.lit.has(b.id) || hover === b.id ? 1 : any ? 0 : 0.6;
        b.glow += (goal - b.glow) * ease;
        if (Math.abs(goal - b.glow) > 0.01) settling = true;
        b.mat.color.copy(offColor).lerp(b.place ? placeColor : skillColor, b.glow);
        b.mesh.scale.setScalar(b.size * (0.8 + b.glow * 0.4 + (b.id === props.picked ? 0.35 : 0)));
        v.copy(b.at).applyMatrix4(world.matrixWorld);
        b.depth = v.z;
        const p = stage.project(v.x, v.y, v.z);
        if (p) { b.sx = p.x; b.sy = p.y; }
      }
      drawText();
      return turning || settling || seeking || (!quiet && !props.picked && !hover);
    },
  });
  host.append(text);
  stage.scene.add(world);
  step(1);
  await breathe();

  // Places on an even inner shell; each skill starts between the places that
  // used it, then neighbours push apart until the names have room.
  const placeAt = new Map<string, Vector3>();
  props.places.forEach((p, i) => {
    const y = 1 - (2 * (i + 0.5)) / props.places.length;
    const a = i * 2.39996;
    const r = Math.sqrt(1 - y * y);
    placeAt.set(p.id, new Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(1.12));
  });
  const spots = props.skills.map((s, i) => {
    const at = s.links.reduce((sum, id) => sum.add(placeAt.get(id)!), new Vector3());
    return at.add(new Vector3(Math.sin(i * 7.3), Math.sin(i * 3.1), Math.cos(i * 5.7)).multiplyScalar(0.35)).normalize();
  });
  const push = new Vector3();
  for (let round = 0; round < 90; round++) {
    for (let i = 0; i < spots.length; i++) {
      for (let j = 0; j < spots.length; j++) {
        if (i === j) continue;
        push.copy(spots[i]).sub(spots[j]);
        const d = push.length() + 1e-4;
        if (d < 0.62) spots[i].addScaledVector(push, ((0.62 - d) / d) * 0.12);
      }
      spots[i].normalize();
    }
  }
  const cubeGeo = new RoundedBoxGeometry(0.3, 0.3, 0.3, 3, 0.06);
  const ballGeo = new SphereGeometry(0.085, 18, 12);
  const add = (n: GlobeNode, at: Vector3, place: boolean) => {
    const mat = new MeshStandardMaterial({ roughness: 0.45 });
    const mesh = new Mesh(place ? cubeGeo : ballGeo, mat);
    mesh.position.copy(at);
    world.add(mesh);
    balls.push({ id: n.id, label: n.label, place, at, mesh, mat, size: 1, glow: 0.6, sx: 0, sy: 0, depth: 0 });
  };
  props.places.forEach((p) => add(p, placeAt.get(p.id)!, true));
  props.skills.forEach((s, i) => add(s, spots[i].multiplyScalar(1.95), false));
  step(2);
  await breathe();

  const makeLines = (opacity: number) => new LineSegments(new BufferGeometry(), new LineBasicMaterial({ transparent: true, opacity }));
  const lines = makeLines(0.3);
  const hotLines = makeLines(0.9);
  world.add(lines, hotLines);
  const relink = () => {
    const [cold, hot]: number[][] = [[], []];
    props.skills.forEach((s, i) => {
      for (const id of s.links) {
        const on = props.picked && (props.picked === s.id || props.picked === id);
        (on ? hot : cold).push(...spots[i].toArray(), ...placeAt.get(id)!.toArray());
      }
    });
    for (const [mesh, data] of [[lines, cold], [hotLines, hot]] as const) {
      mesh.geometry.dispose();
      mesh.geometry = new BufferGeometry();
      mesh.geometry.setAttribute("position", new BufferAttribute(new Float32Array(data), 3));
    }
    (lines.material as LineBasicMaterial).opacity = props.picked ? 0.12 : 0.3;
  };
  const face = () => {
    const b = balls.find((x) => x.id === props.picked);
    aim = b ? -Math.atan2(b.at.x, b.at.z) : null;
  };

  const near = (e: PointerEvent) => {
    const r = stage.canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const reach = e.pointerType === "touch" ? 34 : 24;
    const found = balls
      .map((b) => ({ b, d: Math.hypot(b.sx - x, b.sy + 6 - y) - b.depth * 5 }))
      .filter((c) => c.d < reach)
      .sort((a, b) => a.d - b.d)[0];
    return found?.b.id ?? null;
  };
  const turn = createSpin(host, stage.wake, (e) => {
    const id = near(e);
    if (id) props.onPick(id);
  });
  const move = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const id = turn.spin.held ? null : near(e);
    if (id === hover) return;
    hover = id;
    host.style.cursor = id ? "pointer" : "";
    stage.wake();
  };
  const leave = () => {
    hover = null;
    stage.wake();
  };
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerleave", leave);

  paint();
  relink();
  face();
  await stage.renderer.compileAsync(stage.scene, stage.camera);
  step(3);
  stage.start();

  return {
    update: (next) => {
      const changed = next.picked !== props.picked;
      props = next;
      if (changed) {
        relink();
        face();
      }
      stage.wake();
    },
    dispose: () => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      turn.dispose();
      stage.dispose();
      text.remove();
    },
  };
};
