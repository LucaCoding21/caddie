import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import type { ActionId, V2Color } from "@/lib/v2";

/**
 * The V2 tool in 3D. Framework-free: a page sets `target` (which parts are open,
 * where the camera sits) and the engine eases toward it, drawing only while
 * something is moving. Part names, pivots and travel come from the client's model
 * package; the lighting, colour handling and motion were rebuilt here.
 *
 * Units are millimetres. The body runs roughly x -51..44, y 0..21, z -11..13,
 * nose (brush, opener) at +x, tail (clip, cleat, cigar) at -x, flag facing +z.
 */

export type ToolState = {
  opener: number;
  divot: number;
  brush: number;
  cleat: number;
  cigar: number;
  clip: number;
  marker: number;
  spike: number;
  /** 0 on, 1 slid off the arm */
  head: number;
  /** 0 seated, 1 lifted off its magnets */
  flag: number;
  explode: number;
};

export type Pose = {
  yaw: number;
  pitch: number;
  x: number;
  y: number;
  /** Half the width of the scene the camera should fit, in mm. */
  hw: number;
  roll: number;
};

/** How the tool moves. `turn` and `part` are spring speeds for the camera and the parts:
    lower is slower. */
export type Pace = {
  turn: number;
  part: number;
  /** Seconds a part waits before it opens, so the camera is on its way first. */
  lead: number;
  /** Seconds between parts when several open together. */
  stagger: number;
  /** Millimetres the camera backs off while it swings round. */
  pull: number;
};
/** Answers a press straight away. */
const QUICK: Pace = { turn: 8, part: 10, lead: 0, stagger: 0, pull: 0 };

const CLOSED: ToolState = {
  opener: 0, divot: 0, brush: 0, cleat: 0, cigar: 0, clip: 0,
  marker: 0, spike: 0, head: 0, flag: 0, explode: 0,
};
const pose = (yaw: number, pitch: number, x: number, y: number, hw: number): Pose => ({
  yaw, pitch, x, y, hw, roll: 0,
});
export const REST: Pose = pose(-18, 14, 0, 0, 62);
/** Looking down on the spine, so the logo and wordmark read at first glance. */
export const SPINE: Pose = pose(-21, 47.7, 0, 0, 62);

/** Where to look, and what to open, for each thing a visitor can ask to see. */
export const ACTIONS: Record<ActionId, { state: Partial<ToolState>; pose: Pose }> = {
  opener: { state: { opener: 1 }, pose: pose(156, 16, 26, 0, 76) },
  divot: { state: { divot: 1 }, pose: pose(24, 24, 24, 0, 72) },
  brush: { state: { brush: 1 }, pose: pose(14, 14, 36, 0, 88) },
  // Tipped up, so the body runs off the bottom corner and leaves room for words.
  spike: { state: { brush: 1, spike: 1 }, pose: { ...pose(20, 12, 79, 23, 42), roll: 22 } },
  cleat: { state: { cleat: 1 }, pose: pose(-34, 18, -9, 0, 64) },
  cigar: { state: { cigar: 1 }, pose: pose(202, 14, -19, -4, 82) },
  clip: { state: { clip: 1 }, pose: pose(200, 16, -20, 0, 82) },
  marker: { state: { marker: 1 }, pose: pose(20, 18, 4, 2, 60) },
  flag: { state: { flag: 1 }, pose: pose(24, 20, -2, -2, 70) },
  newbrush: { state: { brush: 1, head: 1 }, pose: pose(14, 14, 46, 0, 98) },
  engrave: { state: {}, pose: pose(-5, 12, -10, 0, 38) },
};

type GroupId =
  | "body" | "lock" | "clip" | "scisA" | "scisB" | "opener"
  | "cleat" | "brush" | "divot" | "marker";
type MatId =
  | "panel" | "flag" | "steel" | "spike" | "satin" | "blade"
  | "dark" | "magnet" | "nylon" | "bristle" | "ink";

const NOSE: [number, number] = [35.4, 6.5];
const TAIL: [number, number] = [-46, 6.5];
const PIVOT: Partial<Record<GroupId, [number, number]>> = {
  opener: NOSE, brush: NOSE, scisA: TAIL, scisB: TAIL, cleat: TAIL, clip: TAIL,
};

const PARTS: Record<string, [GroupId, MatId]> = {
  liner1: ["body", "panel"], "liner-1": ["body", "panel"], cover: ["body", "flag"],
  screws1: ["body", "steel"], "screws-1": ["body", "steel"],
  frame: ["body", "satin"], frame_plain: ["body", "satin"],
  nosebolt: ["body", "steel"], pivotbolt: ["body", "steel"],
  magnet: ["body", "magnet"], magnet_in: ["body", "magnet"],
  springs: ["body", "dark"], lockbar: ["lock", "steel"], lockknob: ["lock", "steel"],
  lockspring: ["body", "steel"], torsion: ["body", "steel"], spine_logo: ["body", "ink"],
  clip_bushing: ["body", "steel"], clip: ["clip", "satin"],
  scisA: ["scisA", "blade"], scisB: ["scisB", "blade"], opener: ["opener", "blade"],
  cleat2: ["cleat", "satin"],
  fb_head: ["brush", "nylon"], fb_bristle: ["brush", "bristle"], fb_arm: ["brush", "satin"],
  fb_spike: ["brush", "spike"], tspring_leg: ["brush", "steel"],
  divot_fork: ["divot", "blade"], divot_button: ["divot", "steel"], marker0: ["marker", "steel"],
};

const EXPLODE: Record<string, number> = {
  liner1: 34, screws1: 62, "liner-1": -22, "screws-1": -56, nosebolt: 61, pivotbolt: 61,
  magnet: 42, magnet_in: 42, lockbar: 22, lockknob: 66, lockspring: 13, torsion: 30,
  cover: 52, clip_bushing: -22, clip: -34, scisA: -8.4, opener: -16.8, scisB: -16.8,
  cleat2: 22, fb_head: 34, fb_bristle: 34, fb_arm: 22, fb_spike: 34, tspring_leg: 12,
  divot_fork: -8.4, divot_button: -8.4, marker0: 74,
};

/** Tapping a part on the model opens the thing it belongs to. */
const PICK: Record<string, ActionId> = {
  cover: "flag", marker0: "marker", divot_fork: "divot", divot_button: "divot",
  lockknob: "brush", lockbar: "brush", fb_arm: "brush", fb_bristle: "newbrush",
  fb_head: "newbrush", fb_spike: "spike", opener: "opener", cleat2: "cleat",
  scisA: "cigar", scisB: "cigar", clip: "clip", clip_bushing: "clip",
};

/** The part a label should point at, per action. */
const ANCHOR: Partial<Record<ActionId, string>> = {
  divot: "divot_fork", brush: "fb_head", spike: "fb_spike", marker: "marker0",
  opener: "opener", cleat: "cleat2", cigar: "scisA", clip: "clip", flag: "cover",
  newbrush: "fb_head",
};

/** Nudge from a part's centre to its working end, in its folded position. */
const AIM: Partial<Record<ActionId, [number, number]>> = {
  divot: [14, 0], cleat: [9, 0], cigar: [12, 0], clip: [12, 0], opener: [-10, 0],
};

const MATERIALS: Record<MatId, [color: number, metal: number, rough: number]> = {
  panel: [0x2b2d31, 0.42, 0.5], flag: [0x183f9a, 0.45, 0.34],
  steel: [0xdfe2e5, 1, 0.2], spike: [0xdfe2e5, 1, 0.2], satin: [0xc9cdd1, 1, 0.34],
  blade: [0xd3d7da, 1, 0.26], dark: [0x55595d, 1, 0.45], magnet: [0xe6e9ec, 0.7, 0.4],
  nylon: [0x232527, 0, 0.55], bristle: [0x2d2f32, 0, 0.75], ink: [0x111214, 0.2, 0.6],
};
/** On pale pages the same parts read as satin: chrome turned to glare there. */
const SATIN: Partial<typeof MATERIALS> = {
  panel: [0x34373b, 0.45, 0.5], flag: [0x1a43a6, 0.5, 0.42],
  steel: [0xc4c8cc, 1, 0.4], spike: [0xc4c8cc, 1, 0.4], satin: [0xb9bdc2, 1, 0.42],
  blade: [0xc3c7cb, 1, 0.36],
};
const PANEL_TINT: Record<V2Color, number> = {
  Black: 0x32353a, Blue: 0x183f9a, Green: 0x1c5f36, Red: 0x981e19,
};
const FLAG_TINT: Record<V2Color, number> = {
  Black: 0x2e3034, Blue: 0x183f9a, Green: 0x1d6338, Red: 0x9f201b,
};

const RAD = Math.PI / 180;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };

let modelBuffer: Promise<THREE.Group> | null = null;
/** One download and one Draco decode per page, however many canvases mount. */
function loadModel() {
  if (!modelBuffer) {
    const draco = new DRACOLoader().setDecoderPath("/draco/");
    modelBuffer = new GLTFLoader()
      .setDRACOLoader(draco)
      .loadAsync("/v2/caddie-v2.glb")
      .then((g) => g.scene)
      .catch((e) => { modelBuffer = null; throw e; })
      .finally(() => draco.dispose());
  }
  return modelBuffer;
}

/** Softboxes in a dark (or pale) room: long clean highlights on the metal. */
function studio(renderer: THREE.WebGLRenderer, light: boolean) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(light ? 0x7d8186 : 0x0d0e10);
  const box = (w: number, h: number, p: [number, number, number], i: number, c = 0xffffff) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide,
      })
    );
    m.position.set(...p);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  if (light) {
    // One big overhead sheet, a side card, and nothing below: the front face
    // reflects whatever is under the tool, so a light there turns it to glare.
    box(14, 8, [0, 9, 0], 2.4);
    box(4, 8, [-9, 3, 2], 2.2);
    box(9, 3, [0, 2, -9], 1.4);
  } else {
    box(9, 2.4, [0, 7, 2], 9);
    box(2.2, 8, [-8, 1, 3], 5);
    box(1.6, 8, [8, 2, -1], 6);
    box(8, 1.2, [0, -6, 4], 1.6);
    box(6, 4, [4, 4, 9], 2.4, 0xfffaf4);
    box(9, 3, [0, 2, -9], 2.4, 0xe6eeff);
  }
  const g = new THREE.PMREMGenerator(renderer);
  const t = g.fromScene(s, light ? 0.04 : 0.03).texture;
  g.dispose();
  return t;
}

export type EngineOptions = {
  /** Pale room for light pages, dark room for dark ones. */
  light?: boolean;
  /** Cast a real shadow on the surface behind the tool, as if lying on it. */
  ground?: number;
  fov?: number;
  exposure?: number;
  maxDpr?: number;
  capture?: boolean;
};

export class V2Engine {
  readonly canvas: HTMLCanvasElement;
  readonly root = new THREE.Group();
  target = { state: { ...CLOSED }, pose: { ...REST } };
  /** Slides the subject inside the frame: fractions of width and height. */
  shift: [number, number] = [0, 0];
  /** Scales every pose's framing. Above 1 leaves more air around the tool. */
  zoom = 1;
  pace: Pace = QUICK;
  /** Degrees of slow idle turn. Stops for good on first touch. */
  sway = 0;
  onFrame: ((e: V2Engine) => void) | null = null;
  reduced = false;

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private mats = {} as Record<MatId, THREE.MeshStandardMaterial>;
  private groups = {} as Record<GroupId, THREE.Group>;
  private parts: Record<string, THREE.Group> = {};
  private meshes: THREE.Mesh[] = [];
  private centers: Record<string, THREE.Vector3> = {};
  private state: ToolState = { ...CLOSED };
  private pose: Pose = { ...REST };
  /** Speed of everything that eases, by name, so motion starts and stops softly. */
  private speed: Record<string, number> = {};
  /** Seconds each part still has to wait before it moves. */
  private wait: Partial<ToolState> = {};
  /** Eased copies of `shift` and `zoom`, so reframing glides like everything else. */
  private frame = { sx: 0, sy: 0, zoom: 1 };
  private drag = { yaw: 0, pitch: 0, vy: 0 };
  private flagTurn = 0;
  private nextFlag: V2Color | null = null;
  private groundMat: THREE.ShadowMaterial | null = null;
  private contact: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> | null = null;
  private text = "";
  private textCanvas = document.createElement("canvas");
  private textTexture: THREE.CanvasTexture;
  private beam: THREE.Sprite;
  private beamLife = 0;
  private font = "Inter, Arial, sans-serif";
  private size = { w: 0, h: 0 };
  private dirty = true;
  private visible = true;
  private raf = 0;
  private last = 0;
  private time = 0;
  private io: IntersectionObserver;
  private ro: ResizeObserver;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement, private opts: EngineOptions = {}) {
    this.canvas = canvas;
    this.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const r = (this.renderer = new THREE.WebGLRenderer({
      canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.capture,
    }));
    // Neutral keeps the anodised colours true to the swatches; ACES dulls them.
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = opts.exposure ?? 1;
    this.scene.environment = studio(r, !!opts.light);
    this.scene.environmentIntensity = opts.light ? 1.05 : 1;
    this.camera = new THREE.PerspectiveCamera(opts.fov ?? 24, 1, 1, 4000);

    const key = new THREE.DirectionalLight(0xffffff, opts.light ? 2 : 1.8);
    key.position.set(-70, 110, 210);
    this.scene.add(key);
    // Flat faces pick up nothing but one tone from distant light. These two sit
    // close, like lamps on a product table, so light falls off across the metal.
    const near = (c: number, i: number, p: [number, number, number]) => {
      const l = new THREE.PointLight(c, i, 0, 2);
      l.position.set(...p);
      this.scene.add(l);
    };
    near(0xffffff, opts.light ? 15000 : 30000, opts.light ? [-46, 40, 62] : [-34, 46, 78]);
    near(0xcfdcff, opts.light ? 1800 : 15000, [74, -34, 62]);
    // The same pair behind, for the tools that open on the back.
    near(0xffffff, opts.light ? 20000 : 30000, [30, 52, -82]);
    near(0xcfdcff, opts.light ? 5000 : 15000, [-72, -30, -66]);
    if (opts.ground) {
      r.shadowMap.enabled = true;
      r.shadowMap.type = THREE.VSMShadowMap;
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      key.shadow.radius = 14;
      key.shadow.blurSamples = 25;
      key.shadow.bias = -0.0006;
      Object.assign(key.shadow.camera, { left: -130, right: 130, top: 110, bottom: -110, near: 20, far: 420 });
      this.groundMat = new THREE.ShadowMaterial({ opacity: opts.ground, color: 0x07090d });
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), this.groundMat);
      plane.position.z = -13.4;
      plane.receiveShadow = true;
      this.scene.add(plane);
      this.contact = this.contactShadow();
    }

    const inner = new THREE.Group();
    inner.position.set(5.5, -10, -2);
    this.root.add(inner);
    this.scene.add(this.root);
    for (const id of Object.keys(MATERIALS) as MatId[]) {
      const [color, metalness, roughness] = (opts.light && SATIN[id]) || MATERIALS[id];
      this.mats[id] = new THREE.MeshStandardMaterial({ color, metalness, roughness });
    }
    for (const id of ["body", "lock", "clip", "scisA", "scisB", "opener", "cleat", "brush", "divot", "marker"] as GroupId[]) {
      const g = new THREE.Group();
      const p = PIVOT[id];
      if (p) g.position.set(p[0], p[1], 0);
      inner.add(g);
      this.groups[id] = g;
    }

    this.textCanvas.width = 1024;
    this.textCanvas.height = 400;
    this.textTexture = new THREE.CanvasTexture(this.textCanvas);
    this.textTexture.colorSpace = THREE.SRGBColorSpace;
    this.textTexture.anisotropy = 8;

    const glow = document.createElement("canvas");
    glow.width = glow.height = 64;
    const gx = glow.getContext("2d")!;
    const grad = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "#fff");
    grad.addColorStop(0.2, "#fff");
    grad.addColorStop(0.42, "rgba(170,205,255,.7)");
    grad.addColorStop(1, "rgba(90,150,255,0)");
    gx.fillStyle = grad;
    gx.fillRect(0, 0, 64, 64);
    this.beam = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(glow), transparent: true, depthTest: false })
    );
    this.beam.visible = false;

    this.io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible) this.wake();
    }, { rootMargin: "120px" });
    this.io.observe(canvas);
    this.ro = new ResizeObserver(() => this.wake());
    this.ro.observe(canvas);
  }

  async load() {
    const css = getComputedStyle(document.documentElement).getPropertyValue("--font-inter").trim();
    if (css) this.font = css;
    const [scene] = await Promise.all([
      loadModel(),
      document.fonts.load(`600 40px ${this.font}`).catch(() => undefined),
    ]);
    if (this.disposed) return;
    const source = scene.clone(true);
    source.updateMatrixWorld(true);
    const found: THREE.Mesh[] = [];
    source.traverse((o) => { if ((o as THREE.Mesh).isMesh) found.push(o as THREE.Mesh); });
    for (const mesh of found) {
      let node: THREE.Object3D | null = mesh;
      while (node && !PARTS[node.name]) node = node.parent;
      if (!node) continue;
      const name = node.name;
      const [group, mat] = PARTS[name];
      const world = mesh.matrixWorld.clone();
      mesh.removeFromParent();
      world.decompose(mesh.position, mesh.quaternion, mesh.scale);
      mesh.material = this.mats[mat];
      mesh.castShadow = mesh.receiveShadow = !!this.opts.ground && mat !== "ink";
      mesh.userData.part = name;
      mesh.geometry.computeBoundingBox();
      this.centers[name] = mesh.geometry.boundingBox!.getCenter(new THREE.Vector3()).applyMatrix4(world);
      const pv = PIVOT[group] ?? [0, 0];
      const holder = new THREE.Group();
      holder.position.set(-pv[0], -pv[1], 0);
      holder.userData.home = holder.position.clone();
      holder.add(mesh);
      this.groups[group].add(holder);
      this.parts[name] = holder;
      this.meshes.push(mesh);
    }
    const decal = new THREE.Mesh(
      new THREE.PlaneGeometry(28, 10.94),
      new THREE.MeshStandardMaterial({
        map: this.textTexture, transparent: true, metalness: 0.1, roughness: 0.5,
        emissive: 0xffffff, emissiveMap: this.textTexture, emissiveIntensity: 0.25,
        polygonOffset: true, polygonOffsetFactor: -2,
      })
    );
    decal.position.set(-9.3, 10, 11.46);
    this.parts.cover?.add(decal, this.beam);
    this.drawText();
    this.last = performance.now();
    this.wake();
  }

  // ---- what a page can ask for

  /** Open one thing (or close everything with null) and frame it. */
  show(action: ActionId | null, rest: Pose = REST) {
    const a = action ? ACTIONS[action] : null;
    this.open({ ...a?.state }, this.pace.lead);
    const next = a ? a.pose : rest;
    this.target.pose = { ...next };
    // Unwind manual turning so the new subject is actually in view.
    this.pose.yaw += this.drag.yaw;
    this.pose.pitch += this.drag.pitch;
    this.drag = { yaw: 0, pitch: 0, vy: 0 };
    while (next.yaw - this.pose.yaw > 180) this.pose.yaw += 360;
    while (this.pose.yaw - next.yaw > 180) this.pose.yaw -= 360;
    if (action) this.sway = 0;
    this.wake();
  }

  /** Scroll-driven pages set state and camera directly, every frame. */
  drive(state: Partial<ToolState>, p: Partial<Pose>) {
    this.wait = {};
    this.target.state = { ...CLOSED, ...state };
    this.target.pose = { ...this.target.pose, ...p };
    this.wake();
  }

  /** Skip the easing: used for the first frame and for stills. */
  settle() {
    this.state = { ...this.target.state };
    this.pose = { ...this.target.pose };
    this.frame = { sx: this.shift[0], sy: this.shift[1], zoom: this.zoom };
    this.speed = {};
    this.wait = {};
    this.wake();
  }

  /** Draw this instant, without waiting for an animation frame. */
  renderNow() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.visible = this.dirty = true;
    this.tick(performance.now());
  }

  setPanel(c: V2Color) {
    this.mats.panel.color.setHex(PANEL_TINT[c]);
    this.wake();
  }

  /** `turn` lifts the flag, flips it and lands it in the new colour. */
  setFlag(c: V2Color, turn = false) {
    if (turn && !this.reduced) {
      this.nextFlag = c;
      this.flagTurn = 1;
    } else this.mats.flag.color.setHex(FLAG_TINT[c]);
    this.wake();
  }

  engrave(text: string) {
    const grew = text.length > this.text.length;
    this.text = text;
    const width = this.drawText();
    if (grew && !this.reduced) {
      this.beam.position.set(-9.3 + ((512 + width / 2 - 20) / 1024 - 0.5) * 28, 10, 12);
      this.beamLife = 1;
    }
    this.wake();
  }

  /** Holds parts out without moving the camera. An empty list shuts it again. */
  peek(state: Partial<ToolState>) {
    this.open(state, 0);
    this.wake();
  }

  /** Sets which parts are out. Closing starts at once; opening waits its turn. */
  private open(state: Partial<ToolState>, lead: number) {
    this.target.state = { ...CLOSED, ...state };
    this.wait = {};
    let turn = 0;
    for (const k of Object.keys(state) as (keyof ToolState)[]) {
      if (this.target.state[k] > this.state[k] + 0.01) this.wait[k] = lead + this.pace.stagger * turn++;
    }
  }

  /** Turn by hand. Deltas in CSS pixels. */
  turn(dx: number, dy: number) {
    this.sway = 0;
    this.drag.yaw -= dx * 0.42;
    this.drag.vy = -dx * 0.42;
    this.drag.pitch = clamp(this.drag.pitch + dy * 0.28, -60, 60);
    this.wake();
  }

  /** What's under the pointer, if it's something that opens. */
  pick(clientX: number, clientY: number): ActionId | null {
    const b = this.canvas.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(
      new THREE.Vector2(((clientX - b.left) / b.width) * 2 - 1, 1 - ((clientY - b.top) / b.height) * 2),
      this.camera
    );
    const hit = ray.intersectObjects(this.meshes.filter((m) => m.visible && m.parent?.visible))[0];
    return hit ? (PICK[hit.object.userData.part] ?? null) : null;
  }

  /** Where a label for this action should point, in CSS pixels on the canvas. */
  anchor(action: ActionId) {
    const name = ANCHOR[action];
    const holder = name ? this.parts[name] : null;
    if (!holder || !name) return null;
    const v = this.centers[name].clone();
    const aim = AIM[action];
    if (aim) v.add(new THREE.Vector3(aim[0], aim[1], 0));
    holder.localToWorld(v).project(this.camera);
    return { x: ((v.x + 1) / 2) * this.size.w, y: ((1 - v.y) / 2) * this.size.h };
  }

  wake() {
    this.dirty = true;
    if (!this.raf && this.visible && !this.disposed && this.meshes.length) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    }
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.io.disconnect();
    this.ro.disconnect();
    this.scene.environment?.dispose();
    Object.values(this.mats).forEach((m) => m.dispose());
    this.textTexture.dispose();
    this.renderer.dispose();
  }

  // ---- internals

  /** The dark seam right where the body meets the surface. */
  private contactShadow() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 192;
    const x = c.getContext("2d")!;
    x.filter = "blur(16px)";
    x.fillStyle = "#07090d";
    x.fillRect(54, 54, 404, 84);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(122, 46),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })
    );
    m.position.set(1, -1.5, -13.2);
    this.scene.add(m);
    return m;
  }

  private drawText() {
    const x = this.textCanvas.getContext("2d")!;
    x.clearRect(0, 0, 1024, 400);
    let width = 0;
    if (this.text) {
      x.fillStyle = "#eceef0";
      x.textAlign = "center";
      x.textBaseline = "middle";
      let f = 300;
      do {
        f -= 6;
        x.font = `600 ${f}px ${this.font}`;
        width = x.measureText(this.text).width;
      } while (width > 980 && f > 60);
      x.fillText(this.text, 512, 212);
    }
    this.textTexture.needsUpdate = true;
    return width;
  }

  private tick = (now: number) => {
    this.raf = 0;
    if (!this.visible || this.disposed) return;
    // A dropped frame slows the motion for a moment instead of making it jump.
    const dt = clamp((now - this.last) / 1000, 0, 0.05);
    this.last = now;
    this.time += dt;
    const ease = (rate: number) => (this.reduced ? 1 : 1 - Math.exp(-rate * dt));
    let motion = 0;

    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (w && h && (w !== this.size.w || h !== this.size.h)) {
      this.size = { w, h };
      this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, this.opts.maxDpr ?? 2));
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.dirty = true; // resizing clears the canvas
    }

    // A spring that never overshoots. Unlike a plain ease it also builds up speed, and
    // keeps the speed it has when it's sent somewhere new halfway.
    const spring = (id: string, x: number, goal: number, rate: number) => {
      if (this.reduced) return goal;
      const v = this.speed[id] ?? 0;
      const off = x - goal;
      const push = (v + rate * off) * dt;
      const fade = Math.exp(-rate * dt);
      this.speed[id] = (v - rate * push) * fade;
      return goal + (off + push) * fade;
    };
    const { turn, part } = this.pace;
    for (const k of Object.keys(this.pose) as (keyof Pose)[]) {
      this.pose[k] = spring(k, this.pose[k], this.target.pose[k], turn);
      motion += Math.abs(this.target.pose[k] - this.pose[k]);
    }
    const f = this.frame;
    for (const [k, goal] of [["sx", this.shift[0]], ["sy", this.shift[1]], ["zoom", this.zoom]] as const) {
      f[k] = spring(k, f[k], goal, turn);
      motion += Math.abs(goal - f[k]) * 60;
    }
    const want = this.target.state;
    for (const k of Object.keys(this.state) as (keyof ToolState)[]) {
      let goal = want[k];
      // The brush head waits for its arm: off only once open, on before folding.
      if (k === "head" && goal && this.state.brush < 0.96) goal = 0;
      if (k === "brush" && this.state.head > 0.04) goal = 1;
      const left = this.wait[k] ?? 0;
      if (left > 0 && !this.reduced) {
        this.wait[k] = left - dt;
        goal = this.state[k];
        motion += 1;
      }
      this.state[k] = spring(`part-${k}`, this.state[k], goal, part);
      motion += Math.abs(goal - this.state[k]) * 40;
    }
    if (this.drag.vy) {
      this.drag.vy *= 1 - ease(5);
      if (!this.held) this.drag.yaw += this.drag.vy;
      if (Math.abs(this.drag.vy) < 0.01) this.drag.vy = 0;
      motion += 1;
    }
    if (this.flagTurn > 0) {
      const was = this.flagTurn;
      this.flagTurn = Math.max(0, was - dt / 0.62);
      if (was > 0.72 && this.flagTurn <= 0.72 && this.nextFlag) {
        this.mats.flag.color.setHex(FLAG_TINT[this.nextFlag]);
        this.nextFlag = null;
      }
      motion += 1;
    }
    if (this.beamLife > 0) {
      this.beamLife = Math.max(0, this.beamLife - dt / 0.38);
      motion += 1;
    }
    if (this.sway && !this.reduced) motion += 1;

    if (this.dirty || motion > 0.02) {
      this.dirty = false;
      this.apply();
      this.aim();
      this.renderer.render(this.scene, this.camera);
      this.onFrame?.(this);
    }
    if (motion > 0.02 || this.dirty) this.raf = requestAnimationFrame(this.tick);
  };

  held = false;

  private apply() {
    const s = this.state;
    const G = this.groups;
    const e = s.explode;
    this.mats.spike.emissive.setHex(0x2f63e0);
    this.mats.spike.emissiveIntensity = 0.7 * s.spike;
    G.opener.rotation.z = 180 * RAD * s.opener;
    G.divot.position.x = 28 * s.divot;
    G.brush.rotation.z = 180 * RAD * s.brush;
    // The lock bar dips as the brush passes it, then clicks back.
    G.lock.position.y = e > 0.01 ? 0 : 1.9 * clamp(Math.sin(Math.PI * clamp(s.brush)) * 4);
    G.cleat.rotation.z = -180 * RAD * s.cleat;
    G.scisB.rotation.z = -180 * RAD * s.cigar;
    G.scisA.rotation.z = -150 * RAD * s.cigar;
    G.clip.rotation.z = -180 * RAD * s.clip;
    G.marker.position.set(0, 10 * s.marker, 20 * s.marker);
    for (const name in this.parts) {
      const p = this.parts[name];
      p.position.copy(p.userData.home);
      p.position.z += (EXPLODE[name] ?? 0) * e;
      if (name === "cleat2") p.position.x -= 14 * e;
    }
    for (const n of ["fb_head", "fb_bristle", "fb_spike"]) {
      if (this.parts[n]) this.parts[n].position.x -= 17 * s.head;
    }
    const cover = this.parts.cover;
    if (cover) {
      const t = this.flagTurn ? smooth(1 - this.flagTurn) : 0;
      const a = t * 2 * Math.PI;
      const c = Math.cos(a);
      const q = Math.sin(a);
      const lift = Math.max(s.flag, Math.sin(Math.PI * t) * 0.8);
      cover.rotation.x = a;
      cover.position.y += 10 - (10 * c - 10.9 * q);
      cover.position.z += 10.9 - (10 * q + 10.9 * c) + 24 * lift;
    }
    if (this.parts.frame && this.parts.frame_plain) {
      this.parts.frame.visible = e < 0.02;
      this.parts.frame_plain.visible = e >= 0.02;
    }
    this.beam.visible = this.beamLife > 0;
    this.beam.scale.setScalar(1.5 + 4 * this.beamLife);
    (this.beam.material as THREE.SpriteMaterial).opacity = this.beamLife;
  }

  private aim() {
    const { camera: C, pose: p, size } = this;
    const idle = this.reduced ? 0 : Math.sin(this.time * 0.55) * this.sway;
    const yaw = (p.yaw + this.drag.yaw + idle) * RAD;
    const pitch = clamp(p.pitch + this.drag.pitch, -80, 80) * RAD;
    const back = this.reduced ? 0 : this.pace.pull * Math.tanh(Math.abs(this.speed.yaw ?? 0) / 120);
    const d = ((p.hw + back) * this.frame.zoom) / (Math.tan((C.fov * RAD) / 2) * Math.min(C.aspect, 1.9));
    C.position.set(
      p.x + d * Math.sin(yaw) * Math.cos(pitch),
      p.y + d * Math.sin(pitch),
      d * Math.cos(yaw) * Math.cos(pitch)
    );
    C.lookAt(p.x, p.y, 0);
    const { sx, sy } = this.frame;
    if (sx || sy) C.setViewOffset(size.w, size.h, sx * size.w, sy * size.h, size.w, size.h);
    else C.clearViewOffset();
    C.updateProjectionMatrix();
    C.updateMatrixWorld();
    this.root.rotation.z = p.roll * RAD;
    this.root.updateMatrixWorld(true);
    // The surface only makes sense from the front; fade it as the tool turns over.
    if (this.groundMat) {
      const facing = Math.cos(yaw) * Math.cos(pitch);
      this.groundMat.opacity = (this.opts.ground ?? 0) * smooth((facing - 0.45) / 0.35) * (1 - this.state.explode);
      if (this.contact) {
        this.contact.material.opacity = this.groundMat.opacity * 1.5;
        this.contact.rotation.z = this.root.rotation.z;
      }
    }
  }
}
