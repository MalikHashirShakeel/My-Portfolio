import {
  BoxGeometry, CanvasTexture, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  Object3D, PlaneGeometry, PMREMGenerator, Shape, ShapeGeometry, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TorusGeometry, Vector3,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Kind } from "@/lib/content";
import { css } from "@/lib/color";
import { calm } from "@/lib/look";
import { breathe, createSpin, createStage, tone } from "./stage";
import type { SceneModule } from "./types";

export type HeroProps = { portrait: HTMLImageElement; onPick: (kind: Kind) => void };

const mat = (roughness = 0.42) => new MeshStandardMaterial({ roughness, metalness: 0 });
const box = (w: number, h: number, d: number, r = 0.08) => new RoundedBoxGeometry(w, h, d, 3, r);
const put = <T extends Mesh | Group | InstancedMesh>(o: T, x: number, y: number, z = 0) => (o.position.set(x, y, z), o);

/** The five label types, each as a thing you can pick up. */
function build(portrait: HTMLImageElement) {
  const main: Record<Kind, MeshStandardMaterial> = { name: mat(), org: mat(), skill: mat(), num: mat(), date: mat() };
  const pale = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
  const ink = mat(0.5);

  const badge = () => {
    const g = new Group();
    g.add(new Mesh(box(2.3, 2.95, 0.17, 0.08), main.name));
    const w = 2.0, h = 2.0, r = 0.1;
    const s = new Shape();
    s.moveTo(r, 0); s.lineTo(w - r, 0); s.quadraticCurveTo(w, 0, w, r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h);
    s.lineTo(r, h); s.quadraticCurveTo(0, h, 0, h - r); s.lineTo(0, r); s.quadraticCurveTo(0, 0, r, 0);
    const face = new ShapeGeometry(s, 6);
    const uv = face.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w, uv.getY(i) / h);
    // Copied to a square canvas: a responsive <img> reports its layout size,
    // not its pixel size, and the graphics driver rejects the mismatch.
    const square = document.createElement("canvas");
    square.width = square.height = 640;
    square.getContext("2d")!.drawImage(portrait, 0, 0, 640, 640);
    const photo = new CanvasTexture(square);
    photo.colorSpace = SRGBColorSpace;
    photo.anisotropy = 4;
    const picture = put(new Mesh(face, new MeshBasicMaterial({ map: photo })), -w / 2, -0.93, 0.09);
    picture.name = "photo";
    g.add(picture);
    g.add(put(new Mesh(box(0.62, 0.13, 0.03, 0.014), ink), 0, 1.27, 0.09));
    g.add(put(new Mesh(box(1.15, 0.13, 0.03, 0.014), ink), -0.42, -1.2, 0.09));
    g.add(put(new Mesh(box(0.42, 0.13, 0.03, 0.014), pale), 0.52, -1.2, 0.09));
    const clip = put(new Mesh(new TorusGeometry(0.2, 0.05, 10, 28), pale), 0, 1.62, 0);
    g.add(clip);
    return g;
  };

  const building = () => {
    const g = new Group();
    g.add(put(new Mesh(box(0.8, 1.9, 0.8), main.org), 0.18, 0.1));
    g.add(put(new Mesh(box(0.7, 1.05, 0.7), main.org), -0.5, -0.32, 0.12));
    g.add(put(new Mesh(box(1.75, 0.1, 1.2, 0.04), ink), -0.12, -0.88, 0.05));
    g.add(put(new Mesh(new CylinderGeometry(0.025, 0.025, 0.4, 8), ink), 0.36, 1.22));
    const spots: [number, number, number][] = [];
    for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) spots.push([-0.04 + x * 0.22, 0.82 - y * 0.27, 0.405]);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) spots.push([-0.62 + x * 0.24, 0 - y * 0.29, 0.475]);
    const windows = new InstancedMesh(new BoxGeometry(0.12, 0.15, 0.02), pale, spots.length);
    const m = new Matrix4();
    spots.forEach((p, i) => windows.setMatrixAt(i, m.makeTranslation(...p)));
    g.add(windows, put(new Mesh(new BoxGeometry(0.2, 0.32, 0.03), ink), 0.18, -0.68, 0.4));
    return g;
  };

  const network = () => {
    const g = new Group();
    const layers = [3, 4, 2].map((n, l) => Array.from({ length: n }, (_, i) => new Vector3((l - 1) * 0.72, (i - (n - 1) / 2) * 0.5, (i % 2) * 0.18 - 0.09)));
    const ball = new SphereGeometry(0.17, 20, 14);
    const up = new Vector3(0, 1, 0);
    layers.forEach((layer, l) => {
      layer.forEach((p, i) => {
        g.add(put(new Mesh(ball, l === 1 && i === 1 ? pale : main.skill), p.x, p.y, p.z));
        for (const q of layers[l + 1] ?? []) {
          const gap = q.clone().sub(p);
          const rod = new Mesh(new CylinderGeometry(0.022, 0.022, gap.length(), 6), ink);
          rod.position.copy(p).addScaledVector(gap, 0.5);
          rod.quaternion.setFromUnitVectors(up, gap.normalize());
          g.add(rod);
        }
      });
    });
    return g;
  };

  const hash = () => {
    const g = new Group();
    for (const s of [-1, 1]) {
      const post = put(new Mesh(box(0.24, 1.5, 0.3), main.num), s * 0.27, 0);
      post.rotation.z = -0.16;
      g.add(post, put(new Mesh(box(1.4, 0.24, 0.3), main.num), 0, s * 0.27));
    }
    return g;
  };

  const calendar = () => {
    const g = new Group();
    g.add(new Mesh(box(1.45, 1.4, 0.24), main.date));
    g.add(put(new Mesh(box(1.25, 0.9, 0.05, 0.02), pale), 0, -0.14, 0.12));
    const days = new InstancedMesh(new BoxGeometry(0.15, 0.13, 0.03), ink, 11);
    const m = new Matrix4();
    for (let i = 0; i < 11; i++) days.setMatrixAt(i, m.makeTranslation(-0.45 + (i % 4) * 0.3, 0.13 - Math.floor(i / 4) * 0.25, 0.15));
    g.add(days, put(new Mesh(box(0.24, 0.2, 0.07, 0.03), main.num), 0.45, -0.37, 0.15));
    for (const s of [-1, 1]) g.add(put(new Mesh(new CylinderGeometry(0.05, 0.05, 0.3, 12), ink), s * 0.4, 0.7, 0.05));
    return g;
  };

  return { main, ink, parts: { name: badge, org: building, skill: network, num: hash, date: calendar } };
}

const TAGS: Record<Kind, string> = { name: "PERSON", org: "ORG", skill: "SKILL", num: "NUMBER", date: "DATE" };

function tagTexture(kind: Kind, canvas = document.createElement("canvas")) {
  canvas.width = 256;
  canvas.height = 64;
  const c = canvas.getContext("2d")!;
  const family = getComputedStyle(document.body).fontFamily;
  c.font = `800 38px ${family}`;
  const w = c.measureText(TAGS[kind]).width + 36;
  c.clearRect(0, 0, 256, 64);
  c.fillStyle = css("--text");
  c.beginPath();
  c.roundRect(128 - w / 2, 4, w, 56, 10);
  c.fill();
  c.fillStyle = css("--bg");
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(TAGS[kind], 128, 34);
  return canvas;
}

type Item = {
  kind: Kind; group: Group; home: Vector3; tilt: [number, number, number]; size: number; tag: Sprite; tagY: number;
  born: number; scale: number; lift: number; phase: number;
};

/** Where things sit, for wide and for tall stages. */
const PLACES: Record<Kind, { wide: [number, number, number]; tilt: [number, number, number]; size: number; tagY: number }> = {
  name: { wide: [0.1, 0.1, 0.6], tilt: [0.02, -0.28, 0.05], size: 1, tagY: -1.86 },
  org: { wide: [-2.35, 1.0, -0.7], tilt: [0.12, 0.5, -0.03], size: 1.02, tagY: -1.24 },
  skill: { wide: [2.35, 1.3, -0.5], tilt: [0.1, -0.5, 0.1], size: 0.98, tagY: -1.12 },
  num: { wide: [-2.05, -1.55, 0.5], tilt: [0.05, 0.45, 0.12], size: 0.92, tagY: -1.12 },
  date: { wide: [2.2, -1.35, 0.4], tilt: [0.05, -0.45, -0.1], size: 0.86, tagY: -1.12 },
};

export const create: SceneModule<HeroProps>["create"] = async (host, first, step) => {
  let props = first;
  const { main, ink, parts } = build(props.portrait);
  const items: Item[] = [];
  const world = new Group();
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const hot = { kind: null as Kind | null };
  const cover = new MeshBasicMaterial({ transparent: true, opacity: 0 });
  const root = document.documentElement;
  const tmp = new Vector3();

  const paint = () => {
    (Object.keys(main) as Kind[]).forEach((k) => tone(`--${k}`, main[k].color));
    tone("--ink", ink.color);
    tone("--name", cover.color);
    for (const it of items) {
      const map = (it.tag.material as SpriteMaterial).map as CanvasTexture;
      tagTexture(it.kind, map.image as HTMLCanvasElement);
      map.needsUpdate = true;
    }
  };

  const stage = createStage(host, {
    fov: 30,
    onColors: paint,
    onResize: (w, h) => {
      // Keep the whole set in frame at any shape of stage.
      const wide = 6.7 / (w / h);
      stage.camera.position.set(0, 0.15, Math.max(5.5, wide) / 2 / Math.tan((15 * Math.PI) / 180) + 0.5);
      stage.camera.lookAt(0, -0.05, 0);
    },
    onFrame: (dt, time) => {
      const quiet = calm();
      const ease = quiet ? 1 : 1 - Math.exp(-dt * 7);
      const turning = turn.glide(dt);
      pointer.x += (pointer.tx - pointer.x) * ease;
      pointer.y += (pointer.ty - pointer.y) * ease;
      world.rotation.set(turn.spin.x + pointer.y * 0.09, turn.spin.y + pointer.x * 0.16, 0);
      const focus = root.dataset.focus as Kind | undefined;
      cover.opacity += ((root.dataset.mask === undefined ? 0 : 1) - cover.opacity) * ease;
      let settling = false;
      for (const it of items) {
        it.born = quiet ? 1 : Math.min(1, it.born + dt * 1.7);
        // Overshoot a little on arrival.
        const t = it.born - 1;
        const arrive = Math.max(0.001, 1 + 2.4 * t * t * t + 1.4 * t * t);
        const scale = !focus ? (hot.kind === it.kind ? 1.12 : 1) : focus === it.kind ? 1.28 : 0.7;
        const lift = focus === it.kind ? 1.1 : focus ? -0.9 : 0;
        it.scale += (scale - it.scale) * ease;
        it.lift += (lift - it.lift) * ease;
        if (Math.abs(scale - it.scale) + Math.abs(lift - it.lift) > 0.004 || it.born < 1) settling = true;
        const bob = quiet ? 0 : Math.sin(time * 0.9 + it.phase);
        it.group.scale.setScalar(it.size * it.scale * arrive);
        it.group.position.copy(it.home).add(tmp.set(0, bob * 0.07, it.lift));
        it.group.rotation.set(it.tilt[0] + bob * 0.03, it.tilt[1] + Math.sin(time * 0.6 + it.phase) * (quiet ? 0 : 0.12), it.tilt[2]);
        it.tag.position.copy(it.group.position).add(tmp.set(0, it.tagY * it.size * it.scale, 0.25));
        it.tag.material.opacity = Math.max(0, it.born * 2 - 1) * (focus && focus !== it.kind ? 0.35 : 1);
      }
      return !quiet || turning || settling || Math.abs(pointer.tx - pointer.x) > 0.002;
    },
  });
  step(1);

  const room = new RoomEnvironment();
  const filter = new PMREMGenerator(stage.renderer);
  stage.scene.environment = filter.fromScene(room, 0.04).texture;
  stage.scene.environmentIntensity = 0.55;
  filter.dispose();
  stage.sky.intensity = 1.1;
  stage.sun.intensity = 1.7;
  stage.scene.add(world);
  await breathe();

  const pick = (e: { clientX: number; clientY: number }): Kind | null => {
    let o: Object3D | null = stage.hit(e, items.map((i) => i.group))?.object ?? null;
    while (o) {
      const it = items.find((i) => i.group === o);
      if (it) return it.kind;
      o = o.parent;
    }
    return null;
  };
  const turn = createSpin(host, stage.wake, (e) => {
    const kind = pick(e);
    if (kind) props.onPick(kind);
  });

  for (const kind of ["name", "org", "skill", "num", "date"] as Kind[]) {
    const p = PLACES[kind];
    const group = parts[kind]();
    if (kind === "name") {
      const photo = group.getObjectByName("photo") as Mesh;
      const shield = new Mesh(photo.geometry, cover);
      shield.position.copy(photo.position).setZ(0.1);
      group.add(shield);
    }
    // Solid target, so a click through the gaps in "#" still counts.
    const target = new Mesh(new BoxGeometry(...(kind === "name" ? [2.3, 3, 0.3] : [1.75, 2, 0.6]) as [number, number, number]));
    target.visible = false;
    group.add(target);
    const map = new CanvasTexture(tagTexture(kind));
    map.colorSpace = SRGBColorSpace;
    const tag = new Sprite(new SpriteMaterial({ map, transparent: true, depthTest: false }));
    tag.scale.set(1.44, 0.36, 1);
    tag.renderOrder = 2;
    world.add(group, tag);
    items.push({ kind, group, home: new Vector3(...p.wide), tilt: p.tilt, size: p.size, tag, tagY: p.tagY, born: 0, scale: 1, lift: 0, phase: items.length * 1.7 });
    step(1 + items.length);
    await breathe();
  }
  // Soft shadow the set floats above.
  const shade = document.createElement("canvas");
  shade.width = shade.height = 128;
  const sc = shade.getContext("2d")!;
  const glow = sc.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, "rgba(0,20,28,.3)");
  glow.addColorStop(1, "rgba(0,20,28,0)");
  sc.fillStyle = glow;
  sc.fillRect(0, 0, 128, 128);
  const floor = new Mesh(new PlaneGeometry(6.3, 1.9), new MeshBasicMaterial({ map: new CanvasTexture(shade), transparent: true, depthWrite: false }));
  floor.rotation.x = -1.25;
  floor.position.set(0, -2.8, -0.6);
  stage.scene.add(floor);

  paint();
  await stage.renderer.compileAsync(stage.scene, stage.camera);

  const hover = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    pointer.tx = (e.clientX / innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / innerHeight) * 2 - 1;
    if (calm()) pointer.tx = pointer.ty = 0;
    const inside = host.contains(e.target as Node);
    const kind = inside && !turn.spin.held ? pick(e) : null;
    if (kind !== hot.kind) {
      hot.kind = kind;
      host.style.cursor = kind ? "pointer" : "";
      stage.wake();
    }
  };
  addEventListener("pointermove", hover, { passive: true });
  const watch = new MutationObserver(stage.wake);
  watch.observe(root, { attributes: true, attributeFilter: ["data-focus", "data-mask"] });
  stage.start();

  return {
    update: (next) => void (props = next),
    dispose: () => {
      watch.disconnect();
      removeEventListener("pointermove", hover);
      turn.dispose();
      stage.scene.environment?.dispose();
      stage.dispose();
    },
  };
};
