import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CircleGeometry, Color, CylinderGeometry, Fog, Group, IcosahedronGeometry,
  InstancedMesh, LineBasicMaterial, LineSegments, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Vector3,
} from "three";
import { rgb } from "@/lib/color";
import { calm } from "@/lib/look";
import { PAINT, type View } from "@/lib/roadcanvas";
import { LANES, LINE, SHAPE, ZONE, type Sim, type Vehicle, type VehicleKind } from "@/lib/traffic";
import { breathe, createSpin, createStage, tone } from "./stage";
import type { SceneModule } from "./types";

export type Shot = "camera" | "above" | "follow";
export type Sky = "day" | "night" | "rain";
export type RoadProps = {
  sim: Sim; shot: Shot; sky: Sky; playing: boolean; tracking: boolean; follow: number | null;
  /** Called after every frame so the tracking overlay matches it. */
  onDraw: (view: View) => void;
  onPick: (id: number) => void;
};

const LANE = 3.6;
const REACH = 260;
const laneX = (x: number) => (x - (LANES - 1) / 2) * LANE;

/** White in the middle, black at the rim: added light that fades to nothing. */
const fade = (g: CircleGeometry) => {
  const shade = new Float32Array(g.attributes.position.count * 3);
  shade.fill(1, 0, 3);
  return g.setAttribute("color", new BufferAttribute(shade, 3));
};

const SKIES: Record<Sky, { sky: number; fog: [number, number]; sun: number; amb: number; lamp: number; ground: number; road: number }> = {
  day: { sky: 0xa9dcea, fog: [70, 210], sun: 2.6, amb: 2.2, lamp: 0, ground: 0x8fc79a, road: 0x4a5a60 },
  night: { sky: 0x0a2129, fog: [50, 170], sun: 0.35, amb: 1.15, lamp: 1, ground: 0x12333a, road: 0x1d333b },
  rain: { sky: 0x6f8a94, fog: [30, 130], sun: 0.7, amb: 1.7, lamp: 0.75, ground: 0x55806c, road: 0x2b3b42 },
};

export const create: SceneModule<RoadProps>["create"] = async (host, first, step) => {
  let props = first;
  const fleet = new Map<number, { group: Group; seen: boolean }>();
  const spare: Record<VehicleKind, Group[]> = { car: [], motorcycle: [], bus: [], truck: [] };
  const eye = new Vector3(0, 8.4, 4);
  const look = new Vector3(0, 0, -36);
  const wantEye = new Vector3();
  const wantLook = new Vector3();
  const up = new Vector3(0, 1, 0);
  const wantUp = new Vector3(0, 1, 0);
  const corner = new Vector3();
  let settled = false;
  let portrait = false;

  const paints = PAINT.map((c) => new MeshLambertMaterial({ color: c }));
  const dark = new MeshLambertMaterial({ color: 0x1b2f36 });
  const tyre = new MeshLambertMaterial({ color: 0x0b1215 });
  const lamp = new MeshBasicMaterial({ color: 0xfff3c0 });
  const brake = new MeshBasicMaterial({ color: 0xff5a4a });
  const beam = new MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, fog: false, vertexColors: true });
  const cube = new BoxGeometry(1, 1, 1);
  const cone = fade(new CircleGeometry(1, 20, Math.PI * 0.5 - 0.3, 0.6));
  const cyl = new CylinderGeometry(0.5, 0.5, 1, 12);

  /** Built nose-first towards +z, the direction traffic drives. */
  const make = (kind: VehicleKind) => {
    const s = SHAPE[kind];
    const w = s.w * LANE * 0.86;
    const len = s.len * (kind === "bus" ? 0.8 : 0.95);
    const g = new Group();
    const add = (m: MeshLambertMaterial | MeshBasicMaterial, x: number, y: number, z: number, sx: number, sy: number, sz: number, paint = false) => {
      const mesh = new Mesh(cube, m);
      mesh.position.set(x, y, z - len / 2);
      mesh.scale.set(sx, sy, sz);
      if (paint) mesh.name = "paint";
      g.add(mesh);
    };
    const wheels = (zs: number[], r: number) => {
      for (const z of zs) for (const side of [-1, 1]) {
        const m = new Mesh(cyl, tyre);
        m.rotation.z = Math.PI / 2;
        m.scale.set(r * 2, 0.32, r * 2);
        m.position.set(side * (w / 2 - 0.12), r, z - len / 2);
        g.add(m);
      }
    };
    let tall = 1.5;
    if (kind === "car") {
      add(paints[0], 0, 0.62, 0, w, 0.62, len, true);
      add(dark, 0, 1.16, -0.25, w * 0.86, 0.5, len * 0.52);
      add(paints[0], 0, 1.44, -0.25, w * 0.82, 0.1, len * 0.44, true);
      wheels([len * 0.3, -len * 0.3], 0.36);
    } else if (kind === "bus") {
      tall = 3;
      add(paints[0], 0, 1.7, 0, w, 2.5, len, true);
      add(dark, 0, 2.05, 0.02, w * 1.01, 0.85, len * 0.94);
      add(dark, 0, 1.95, len / 2, w * 0.86, 1.2, 0.08);
      wheels([len * 0.32, -len * 0.3], 0.5);
    } else if (kind === "truck") {
      tall = 3;
      add(paints[0], 0, 1.35, len * 0.36, w * 0.94, 1.9, len * 0.26, true);
      add(dark, 0, 1.75, len / 2 - 0.02, w * 0.8, 0.7, 0.1);
      add(paints[0], 0, 1.8, -len * 0.14, w, 2.4, len * 0.68, true);
      wheels([len * 0.34, -len * 0.1, -len * 0.34], 0.48);
    } else {
      tall = 1.75;
      add(paints[0], 0, 0.72, 0, 0.3, 0.42, 1.5, true);
      add(dark, 0, 1.18, -0.15, 0.5, 0.65, 0.42);
      add(paints[1], 0, 1.62, -0.1, 0.32, 0.32, 0.36);
      wheels([], 0);
      for (const z of [0.72, -0.72]) {
        const m = new Mesh(cyl, tyre);
        m.rotation.z = Math.PI / 2;
        m.scale.set(0.66, 0.16, 0.66);
        m.position.set(0, 0.33, z - len / 2);
        g.add(m);
      }
    }
    const sides = kind === "motorcycle" ? [0] : [-w * 0.34, w * 0.34];
    for (const x of sides) {
      add(lamp, x, 0.72, len / 2 + 0.02, 0.34, 0.2, 0.06);
      add(brake, x, 0.78, -len / 2 - 0.02, 0.34, 0.16, 0.06);
      const light = new Mesh(cone, beam);
      light.rotation.x = Math.PI / 2;
      light.position.set(x, 0.06, 0.1);
      light.scale.setScalar(9);
      g.add(light);
    }
    g.userData = { w, len, tall };
    return g;
  };

  const project: View["ground"] = (lane, z) => {
    const p = stage.project(laneX(lane), 0.05, -z);
    return p && p.y > -200 && p.y < stage.size().h + 400 ? p : null;
  };
  const box: View["box"] = (v) => {
    const it = fleet.get(v.id);
    if (!it || !it.group.visible) return null;
    const { w, len, tall } = it.group.userData;
    let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
    for (let i = 0; i < 8; i++) {
      corner.set(((i & 1) - 0.5) * w, i & 2 ? tall : 0, i & 4 ? -len : 0).applyMatrix4(it.group.matrixWorld);
      const p = stage.project(corner.x, corner.y, corner.z);
      if (!p) return null;
      x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x);
      y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
    }
    const { w: W, h: H } = stage.size();
    if (x1 < 0 || y1 < 0 || x0 > W || y0 > H || x1 - x0 > W) return null;
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  };
  const view: View = { ground: project, box, labels: true };

  const place = (dt: number) => {
    for (const it of fleet.values()) it.seen = false;
    for (const v of props.sim.vehicles()) {
      let it = fleet.get(v.id);
      if (!it) {
        const group = spare[v.kind].pop() ?? make(v.kind);
        group.visible = true;
        group.traverse((o) => { if (o.name === "paint") (o as Mesh).material = paints[v.paint]; });
        world.add(group);
        fleet.set(v.id, (it = { group, seen: true }));
      }
      it.seen = true;
      it.group.position.set(laneX(v.x), 0, -v.z);
      it.group.rotation.y = (v.lane - v.x) * (v.v > 0.5 ? 0.22 : 0);
      if (v.stalled) it.group.rotation.y = 0.12;
    }
    for (const [id, it] of fleet) {
      if (it.seen) continue;
      const kind = (Object.keys(SHAPE) as VehicleKind[]).find((k) => SHAPE[k].len * (k === "bus" ? 0.8 : 0.95) === it.group.userData.len)!;
      world.remove(it.group);
      spare[kind].push(it.group);
      fleet.delete(id);
    }

    const { w, h } = stage.size();
    const wide = w / h;
    let fov = wide > 1.6 ? 34 : wide > 1 ? 44 : 58;
    wantUp.set(0, 1, 0);
    if (props.shot === "camera") {
      wantEye.set(0, 9.2, 3);
      wantLook.set(0, 0, wide > 1.6 ? -30 : -24);
    } else if (props.shot === "above") {
      // Straight down, with the road running along the longer side.
      // Wide layouts leave room for the panels on each side.
      const span = (ZONE[1] - ZONE[0] + 14) * (stage.size().w >= 1100 ? 1.55 : 1);
      fov = 30;
      const tan = Math.tan((15 * Math.PI) / 180) * 2;
      portrait = wide < 1.15;
      const tallEnough = portrait ? span / tan : Math.max(span / wide, LANES * LANE + 9) / tan;
      wantEye.set(0, tallEnough, -(ZONE[0] + ZONE[1]) / 2 );
      wantLook.set(0, 0, -(ZONE[0] + ZONE[1]) / 2);
      wantUp.set(portrait ? 0 : -1, 0, portrait ? -1 : 0);
    } else {
      const v = target();
      const x = v ? laneX(v.x) : 0;
      const z = v ? -v.z : -45;
      wantEye.set(x * 0.7, 5.6, z - 17);
      wantLook.set(x, 0.8, z + 6);
      fov = wide > 1.2 ? 46 : 58;
    }
    const ease = !settled || calm() ? 1 : 1 - Math.exp(-dt * 3.2);
    settled = true;
    eye.lerp(wantEye, ease);
    look.lerp(wantLook, ease);
    up.lerp(wantUp, ease).normalize();
    const cam = stage.camera;
    cam.fov += (fov - cam.fov) * ease;
    cam.up.copy(up);
    cam.position.copy(eye);
    if (props.shot === "camera") {
      // Dragging pans the roadside camera a little, as a real one would.
      cam.position.x += Math.sin(turn.spin.y) * 9;
      cam.position.y += turn.spin.x * 8;
      turn.spin.y = Math.max(-1.1, Math.min(1.1, turn.spin.y));
    }
    cam.lookAt(look);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    return eye.distanceToSquared(wantEye) > 0.01 || Math.abs(fov - cam.fov) > 0.05;
  };
  const target = (): Vehicle | undefined => {
    const list = props.sim.vehicles();
    return list.find((v) => v.id === props.follow) ?? list.filter((v) => v.z > 34 && v.z < 84).sort((a, b) => b.z - a.z)[0];
  };

  const stage = createStage(host, {
    fov: 40,
    onColors: () => sky(),
    onFrame: (dt) => {
      if (props.playing) props.sim.step(dt);
      const gliding = turn.glide(dt);
      const moving = place(dt);
      if (props.sky === "rain") {
        const y = drops.geometry.attributes.position as BufferAttribute;
        if (props.playing && !calm()) {
          for (let i = 0; i < y.count; i += 2) {
            let top = y.getY(i) - dt * 34;
            if (top < 0.8) top += 26;
            y.setY(i, top);
            y.setY(i + 1, top - 0.8);
          }
          y.needsUpdate = true;
        }
        drops.position.copy(stage.camera.position).setY(0);
      }
      world.updateMatrixWorld();
      props.onDraw(view);
      return props.playing || moving || gliding;
    },
  });
  const world = new Group();
  stage.scene.add(world);
  stage.scene.fog = new Fog(0xffffff, 60, 200);
  const turn = createSpin(host, stage.wake, (e) => {
    const r = stage.canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    // Nearest tracked box that contains the tap.
    const found = props.sim.vehicles().filter((v) => {
      const b = box(v);
      return b && x > b.x - 6 && x < b.x + b.w + 6 && y > b.y - 24 && y < b.y + b.h + 6;
    }).sort((a, b) => a.z - b.z)[0];
    if (found) props.onPick(found.id);
  });
  step(1);
  await breathe();

  const groundMat = new MeshLambertMaterial();
  const roadMat = new MeshLambertMaterial();
  const white = new MeshBasicMaterial({ color: 0xe8f1f2 });
  const strip = (w: number, x: number, z: number, len: number, y: number, m: MeshLambertMaterial | MeshBasicMaterial) => {
    const p = new Mesh(new PlaneGeometry(w, len), m);
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, y, z);
    world.add(p);
    return p;
  };
  const roadW = LANES * LANE + 1.4;
  strip(400, 0, -90, REACH + 200, -0.04, groundMat);
  strip(roadW, 0, -90, REACH, 0, roadMat);
  for (const s of [-1, 1]) strip(0.22, s * (roadW / 2 - 0.45), -90, REACH, 0.012, white);
  const m4 = new Matrix4();
  const dashes = new InstancedMesh(new BoxGeometry(0.16, 0.01, 3.4), white, 3 * 28);
  let n = 0;
  for (let l = 1; l < LANES; l++) for (let i = 0; i < 28; i++) dashes.setMatrixAt(n++, m4.makeTranslation((l - LANES / 2) * LANE, 0.012, 22 - i * 9));
  world.add(dashes);
  const lineMat = new MeshBasicMaterial();
  const zoneMat = new MeshBasicMaterial({ transparent: true, opacity: 0.2, depthWrite: false });
  const line = strip(LANES * LANE, 0, -LINE, 0.5, 0.02, lineMat);
  const zone = strip(LANES * LANE, 0, -(ZONE[0] + ZONE[1]) / 2, ZONE[1] - ZONE[0], 0.016, zoneMat);
  step(2);
  await breathe();

  // Roadside: barriers, street lights, trees and a few buildings.
  const steel = new MeshLambertMaterial({ color: 0x9db4ba });
  const post = new InstancedMesh(new BoxGeometry(0.14, 7, 0.14), steel, 18);
  const arm = new InstancedMesh(new BoxGeometry(2, 0.12, 0.12), steel, 18);
  const bulb = new InstancedMesh(new BoxGeometry(0.7, 0.1, 0.3), lamp, 18);
  const pool = new MeshBasicMaterial({ color: 0xffd88a, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, fog: false, vertexColors: true });
  const spot = fade(new CircleGeometry(5.4, 32));
  for (let i = 0; i < 18; i++) {
    const s = i % 2 ? 1 : -1;
    const z = 10 - Math.floor(i / 2) * 22;
    const x = s * (roadW / 2 + 1.1);
    post.setMatrixAt(i, m4.makeTranslation(x, 3.5, z));
    arm.setMatrixAt(i, m4.makeTranslation(x - s * 0.95, 7, z));
    bulb.setMatrixAt(i, m4.makeTranslation(x - s * 1.7, 6.9, z));
    const glow = new Mesh(spot, pool);
    glow.rotation.x = -Math.PI / 2;
    glow.position.set(x - s * 2.6, 0.03, z);
    world.add(glow);
  }
  const rail = new MeshLambertMaterial({ color: 0xc7d6da });
  for (const s of [-1, 1]) {
    const b = new Mesh(new BoxGeometry(0.16, 0.36, REACH), rail);
    b.position.set(s * (roadW / 2 + 0.35), 0.62, -90);
    world.add(b);
  }
  const leaf = new MeshLambertMaterial();
  const crowns = new InstancedMesh(new IcosahedronGeometry(1.7, 1), leaf, 44);
  const trunks = new InstancedMesh(new CylinderGeometry(0.16, 0.22, 2, 7), new MeshLambertMaterial({ color: 0x6d5443 }), 44);
  const blocks = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshLambertMaterial({ color: 0xffffff }), 26);
  const wall = new Color();
  // Fixed pseudo-random placement, so the street looks the same every visit.
  const rnd = (i: number) => { const s = Math.sin(i * 127.1) * 43758.5; return s - Math.floor(s); };
  for (let i = 0; i < 44; i++) {
    const s = i % 2 ? 1 : -1;
    const x = s * (roadW / 2 + 4.5 + rnd(i) * 7);
    const z = 12 - i * 4.4;
    const k = 0.75 + rnd(i + 50) * 0.6;
    trunks.setMatrixAt(i, m4.makeTranslation(x, 1, z));
    crowns.setMatrixAt(i, m4.makeScale(k, k * 1.15, k).setPosition(x, 2.6 + k, z));
  }
  for (let i = 0; i < 26; i++) {
    const s = i % 2 ? 1 : -1;
    const tall = 6 + rnd(i + 9) * 17;
    blocks.setMatrixAt(i, m4.makeScale(8 + rnd(i) * 5, tall, 9 + rnd(i + 3) * 5).setPosition(s * (roadW / 2 + 22 + rnd(i + 7) * 13), tall / 2, 8 - i * 7.6));
    blocks.setColorAt(i, wall.set(["#cfe0e3", "#e7d3c8", "#bcd3dc", "#dcdfc9"][i % 4]));
  }
  world.add(post, arm, bulb, crowns, trunks, blocks);
  for (const o of [post, arm, bulb, crowns, trunks, blocks, dashes]) o.frustumCulled = false;
  step(3);
  await breathe();

  const N = 700;
  const pts = new Float32Array(N * 6);
  for (let i = 0; i < N; i++) {
    const x = (rnd(i) - 0.5) * 60, y = rnd(i + 0.5) * 26, z = -rnd(i + 0.25) * 60 + 6;
    pts.set([x, y, z, x, y - 0.8, z], i * 6);
  }
  const rain = new BufferGeometry();
  rain.setAttribute("position", new BufferAttribute(pts, 3));
  const drops = new LineSegments(rain, new LineBasicMaterial({ color: 0xd8ecf2, transparent: true, opacity: 0.5 }));
  drops.frustumCulled = false;
  stage.scene.add(drops);

  const sky = () => {
    const s = SKIES[props.sky];
    const fog = stage.scene.fog as Fog;
    if (props.sky === "night") fog.color.setRGB(...(rgb("--deep").map((c) => c / 255) as [number, number, number]), "srgb");
    else fog.color.set(s.sky);
    stage.renderer.setClearColor(fog.color, 1);
    // From straight above, fog would only hide the road.
    fog.near = props.shot === "above" ? 500 : s.fog[0];
    fog.far = props.shot === "above" ? 900 : s.fog[1];
    stage.sun.intensity = s.sun;
    stage.sky.intensity = s.amb;
    groundMat.color.set(s.ground);
    roadMat.color.set(s.road);
    leaf.color.set(props.sky === "day" ? 0x4e9f6e : props.sky === "rain" ? 0x3f7a5b : 0x1f5a4c);
    beam.opacity = s.lamp * 0.34;
    pool.opacity = s.lamp * 0.36;
    drops.visible = props.sky === "rain";
    line.visible = zone.visible = props.tracking;
    tone("--num", lineMat.color);
    tone("--date", zoneMat.color);
  };
  sky();
  place(0);
  await stage.renderer.compileAsync(stage.scene, stage.camera);
  step(4);
  stage.start();

  return {
    update: (next) => {
      props = next;
      sky();
      stage.wake();
    },
    dispose: () => {
      turn.dispose();
      stage.dispose();
    },
  };
};
