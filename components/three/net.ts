import { BoxGeometry, BufferAttribute, BufferGeometry, Color, Group, InstancedMesh, LineBasicMaterial, LineSegments, Matrix4, MeshStandardMaterial, Vector3 } from "three";
import { css } from "@/lib/color";
import type { Pass } from "@/lib/digitnet";
import { calm } from "@/lib/look";
import { breathe, createSpin, createStage, tone } from "./stage";
import type { SceneModule } from "./types";

export type NetProps = { pass: Pass };

/** One flat grid of cells per layer; a cell grows and lights up as it fires. */
type Layer = { mesh: InstancedMesh; at: Vector3[]; now: Float32Array; goal: Float32Array; size: number; color: Color };

export const create: SceneModule<NetProps>["create"] = async (host, first, step) => {
  let props = first;
  const world = new Group();
  const layers: Layer[] = [];
  const off = new Color();
  const mix = new Color();
  const m = new Matrix4();
  const text = document.createElement("canvas");
  text.className = "gl-text";
  text.setAttribute("aria-hidden", "true");
  const pen = text.getContext("2d")!;
  let ink = "";
  let soft = "";
  let family = "";
  const v = new Vector3();

  const stage = createStage(host, {
    fov: 30,
    onColors: () => {
      paint();
      dirty = true;
    },
    onResize: (w, h) => {
      const fit = Math.max(4.4, 7.7 / (w / h));
      stage.camera.position.set(0, 0.2, fit / 2 / Math.tan((15 * Math.PI) / 180) + 1);
      stage.camera.lookAt(0, 0, 0);
    },
    onFrame: (dt) => {
      const quiet = calm();
      const turning = turn.glide(dt);
      world.rotation.set(turn.spin.x + 0.1, turn.spin.y - 0.42, 0);
      let settling = false;
      layers.forEach((l, i) => {
        // Later layers respond a beat after earlier ones.
        const ease = quiet ? 1 : 1 - Math.exp(-dt * (13 - i * 2.6));
        let changed = dirty;
        for (let c = 0; c < l.now.length; c++) {
          const gap = l.goal[c] - l.now[c];
          if (Math.abs(gap) < 0.004) continue;
          l.now[c] += gap * ease;
          changed = settling = true;
        }
        if (changed) fill(l, i);
      });
      dirty = false;
      world.updateMatrixWorld();
      drawText();
      return turning || settling;
    },
  });
  let dirty = true;
  host.append(text);
  stage.scene.add(world);
  step(1);
  await breathe();

  const cube = new BoxGeometry(1, 1, 1);
  const addLayer = (at: Vector3[], size: number) => {
    const mesh = new InstancedMesh(cube, new MeshStandardMaterial({ roughness: 0.55 }), at.length);
    mesh.frustumCulled = false;
    world.add(mesh);
    layers.push({ mesh, at, size, color: new Color(), now: new Float32Array(at.length), goal: new Float32Array(at.length) });
  };
  /** Lays out feature maps as a wall of small grids. */
  const wall = (x: number, maps: number, across: number, cells: number, size: number, gap: number) => {
    const down = Math.ceil(maps / across);
    const span = cells * size + gap;
    const out: Vector3[] = [];
    for (let k = 0; k < maps; k++) {
      for (let r = 0; r < cells; r++) {
        for (let c = 0; c < cells; c++) {
          const z = ((k % across) - (across - 1) / 2) * span + (c - (cells - 1) / 2) * size;
          const y = ((down - 1) / 2 - Math.floor(k / across)) * span + ((cells - 1) / 2 - r) * size;
          out.push(new Vector3(x, y, z));
        }
      }
    }
    return out;
  };
  addLayer(wall(-2.9, 1, 1, 8, 0.25, 0), 0.22);
  addLayer(wall(-1.05, 8, 2, 6, 0.115, 0.14), 0.1);
  addLayer(wall(0.95, 12, 3, 4, 0.145, 0.16), 0.125);
  addLayer(Array.from({ length: 10 }, (_, d) => new Vector3(2.75, (4.5 - d) * 0.34, 0)), 0.25);
  step(2);
  await breathe();

  const links = new LineSegments(new BufferGeometry(), new LineBasicMaterial({ transparent: true, opacity: 0.85 }));
  links.frustumCulled = false;
  world.add(links);

  const paint = () => {
    ["--name", "--org", "--skill", "--num"].forEach((name, i) => tone(name, layers[i].color));
    tone("--faint", off);
    tone("--num", (links.material as LineBasicMaterial).color);
    ink = css("--text");
    soft = css("--soft");
    family = getComputedStyle(host).fontFamily;
  };
  const fill = (l: Layer, i: number) => {
    l.at.forEach((p, c) => {
      const a = l.now[c];
      if (i === 3) {
        // The answer: bars that reach out as the odds rise.
        const len = 0.1 + a * 1.2;
        m.makeScale(len, l.size, l.size).setPosition(p.x + len / 2, p.y, p.z);
      } else {
        const s = l.size;
        m.makeScale(s * (0.5 + a * 1.9), s, s).setPosition(p.x, p.y, p.z);
      }
      l.mesh.setMatrixAt(c, m);
      l.mesh.setColorAt(c, mix.copy(off).lerp(l.color, Math.min(1, a * 1.15)));
    });
    l.mesh.instanceMatrix.needsUpdate = true;
    if (l.mesh.instanceColor) l.mesh.instanceColor.needsUpdate = true;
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
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    const drawn = props.pass.odds.some((o) => o > 0.11);
    layers[3].at.forEach((p, d) => {
      v.set(p.x - 0.24, p.y, p.z).applyMatrix4(world.matrixWorld);
      const s = stage.project(v.x, v.y, v.z);
      if (!s) return;
      const win = drawn && d === props.pass.best;
      pen.font = `${win ? 800 : 600} ${win ? 19 : 14}px ${family}`;
      pen.fillStyle = win ? ink : soft;
      pen.fillText(String(d), s.x, s.y);
    });
  };

  const aim = () => {
    const { input, first: a, second: b, odds, best, why } = props.pass;
    const set = (l: Layer, data: ArrayLike<number>, top: number) => {
      for (let i = 0; i < l.goal.length; i++) l.goal[i] = top ? Math.min(1, data[i] / top) : 0;
    };
    const max = (d: Float32Array) => d.reduce((p, c) => Math.max(p, c), 0);
    const blank = !max(input);
    set(layers[0], input, 1);
    set(layers[1], a, blank ? 0 : max(a));
    set(layers[2], b, blank ? 0 : max(b));
    set(layers[3], odds, blank ? 0 : 1);
    // Lines run from the cells that argued hardest for the answer, back to
    // the patch of the first layer each one looked at.
    const pts: number[] = [];
    if (!blank) {
      const end = layers[3].at[best];
      for (const i of why) {
        const p = layers[2].at[i];
        pts.push(p.x + 0.1, p.y, p.z, end.x, end.y, end.z);
        const r = Math.floor((i % 16) / 4) + 1;
        const c = (i % 4) + 1;
        let from = 0;
        for (let k = 1; k < 8; k++) if (a[k * 36 + r * 6 + c] > a[from * 36 + r * 6 + c]) from = k;
        const q = layers[1].at[from * 36 + r * 6 + c];
        const o = layers[0].at[(r + 1) * 8 + c + 1];
        pts.push(q.x, q.y, q.z, p.x, p.y, p.z, o.x, o.y, o.z, q.x, q.y, q.z);
      }
    }
    links.geometry.dispose();
    links.geometry = new BufferGeometry();
    links.geometry.setAttribute("position", new BufferAttribute(new Float32Array(pts), 3));
  };
  const turn = createSpin(host, stage.wake, () => {});
  paint();
  aim();
  layers.forEach(fill);
  await stage.renderer.compileAsync(stage.scene, stage.camera);
  step(3);
  stage.start();

  return {
    update: (next) => {
      props = next;
      aim();
      stage.wake();
    },
    dispose: () => {
      turn.dispose();
      stage.dispose();
      text.remove();
    },
  };
};
