/* 3D muscle viewer for the Body tab (ES module, loaded only when the tab is opened).
   Model: anatomy/anatomy.glb — 467 named muscle meshes (BodyParts3D © DBCLS, Z-Anatomy by Gauthier Kervyn,
   CC BY-SA; Draco-compressed by Kinetic Atlas). Head: Lee Perry-Smith scan, CC BY 3.0. See anatomy/ATTRIBUTION.md.
   Loading, orientation (Z-up, millimetres) and head fitting follow Kinetic Atlas (MIT, github.com/abhitsian/kinetic-atlas).
   The viewer keeps one renderer alive and moves its canvas into whatever container the app renders. */
import * as THREE from "three";
import { OrbitControls } from "../vendor/three/OrbitControls.js";
import { GLTFLoader } from "../vendor/three/GLTFLoader.js";
import { DRACOLoader } from "../vendor/three/DRACOLoader.js";

const ROOT = new URL("../", import.meta.url).href;
const BODY = window.BODY;
let R = null; /* renderer state, created once */

export function supported() {
  try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; }
}

function create() {
  const wrap = document.createElement("div"); wrap.className = "b3d-canvas";
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  const mobile = matchMedia("(pointer:coarse)").matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.75 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  renderer.localClippingEnabled = true;
  wrap.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 40);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false;
  controls.minDistance = 0.7; controls.maxDistance = 6; controls.rotateSpeed = 0.8;
  /* lighting: cool rim + warm key, to sit in the app's dark blue interface */
  scene.add(new THREE.HemisphereLight(0xbfd2ff, 0x1a1420, 0.65));
  const key = new THREE.DirectionalLight(0xfff0e0, 2.1); key.position.set(1.6, 3, 2.6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fa8ff, 1.6); rim.position.set(-2.2, 2.2, -2.6); scene.add(rim);
  const fill = new THREE.DirectionalLight(0x9b7bff, 0.5); fill.position.set(-2, 0.6, 2); scene.add(fill);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(0.55, 48), new THREE.MeshBasicMaterial({ color: 0x4cb3ff, transparent: true, opacity: 0.07 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0.002; scene.add(floor);
  const mat = {
    muscle: new THREE.MeshStandardMaterial({ color: 0x6b2a34, roughness: 0.62, metalness: 0, side: THREE.DoubleSide }),
    tissue: new THREE.MeshStandardMaterial({ color: 0x3a3346, roughness: 0.8, metalness: 0, side: THREE.DoubleSide })
  };
  R = { wrap, renderer, scene, camera, controls, mat, units: {}, pick: [], body: null, ready: false, loop: false, host: null, onPick: null, colors: {}, sel: null, dirty: true, height: 1.75 };
  controls.addEventListener("change", () => (R.dirty = true));
  /* tap to select (ignore drags) */
  let down = null;
  renderer.domElement.addEventListener("pointerdown", e => (down = [e.clientX, e.clientY]));
  renderer.domElement.addEventListener("pointerup", e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || !R.ready) return;
    const r = renderer.domElement.getBoundingClientRect(), v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster(); ray.setFromCamera(v, camera);
    const hit = ray.intersectObjects(R.pick, false)[0];
    if (R.onPick) R.onPick(hit ? hit.object.userData.unit : null);
  });
  new ResizeObserver(() => resize()).observe(wrap);
  load();
}

function status(t) { const el = R.host && R.host.querySelector(".b3d-status"); if (el) { el.textContent = t || ""; el.hidden = !t; } R.statusText = t; }

function load() {
  const draco = new DRACOLoader().setDecoderPath(ROOT + "vendor/three/draco/");
  const loader = new GLTFLoader().setDRACOLoader(draco);
  status("Loading anatomical model…");
  loader.load(ROOT + "anatomy/anatomy.glb", gltf => {
    const root = gltf.scene;
    root.rotation.x = -Math.PI / 2; root.scale.setScalar(0.001); root.updateMatrixWorld(true);
    const unitMats = {};
    root.traverse(o => {
      if (!o.isMesh) return;
      const u = BODY.unitOfMesh(o.name);
      o.userData.anat = BODY.meshKey(o.name);
      if (u) {
        if (!unitMats[u]) unitMats[u] = R.mat.muscle.clone();
        o.material = unitMats[u]; o.userData.unit = u; R.pick.push(o);
        (R.units[u] = R.units[u] || []).push(o);
      } else o.material = R.mat.tissue;
    });
    R.unitMats = unitMats;
    /* the source is a cadaver: hide exposed facial muscles, a scanned head goes there instead */
    const full = new THREE.Box3().setFromObject(root), H = full.max.y - full.min.y, chin = full.max.y - 0.145 * H, each = new THREE.Box3(), facial = [];
    root.traverse(o => { if (!o.isMesh) return; each.setFromObject(o); const span = each.max.y - each.min.y;
      if (each.min.y > chin || ((each.min.y + each.max.y) / 2 > chin && span < 0.05 * H)) { o.visible = false; facial.push(o); } });
    R.pick = R.pick.filter(m => m.visible);
    const box = new THREE.Box3().setFromObject(root), c = box.getCenter(new THREE.Vector3());
    root.position.x -= c.x; root.position.z -= c.z; root.position.y -= box.min.y;
    const body = new THREE.Group(); body.add(root); R.scene.add(body); R.body = body; root.updateMatrixWorld(true);
    R.height = box.max.y - box.min.y;
    if (facial.length) { const hb = new THREE.Box3(); facial.forEach(o => hb.union(each.setFromObject(o))); addHead(loader, hb); }
    R.ready = true; status(""); view(R.pendingView || "front", true); apply();
  }, e => { if (e.total) status("Loading anatomical model… " + Math.round((e.loaded / e.total) * 100) + "%"); },
  () => { R.failed = true; status(""); if (R.onFail) R.onFail(); });
}
function addHead(loader, box) {
  const target = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3());
  loader.load(ROOT + "anatomy/head.glb", g => {
    let src = null; g.scene.traverse(o => { if (o.isMesh && !src) src = o; }); if (!src) return;
    const cut = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const head = new THREE.Mesh(src.geometry, new THREE.MeshStandardMaterial({ color: 0x2e3552, roughness: 0.7, metalness: 0.05, clippingPlanes: [cut], side: THREE.DoubleSide }));
    head.geometry.computeBoundingBox();
    const b = head.geometry.boundingBox, size = b.getSize(new THREE.Vector3()), mid = b.getCenter(new THREE.Vector3()), sc = (target.y * 1.3) / size.y;
    head.scale.setScalar(sc);
    head.position.set(centre.x - mid.x * sc, box.max.y - b.max.y * sc + target.y * 0.02, centre.z - mid.z * sc);
    cut.constant = -(box.min.y - target.y * 0.04);
    R.body.add(head); R.dirty = true;
  });
}

function resize() {
  if (!R || !R.host) return;
  const w = R.wrap.clientWidth || 300, h = R.wrap.clientHeight || 400;
  R.renderer.setSize(w, h, false); R.camera.aspect = w / h; R.camera.updateProjectionMatrix(); R.dirty = true;
}
function tick() {
  if (!R.loop) return;
  requestAnimationFrame(tick);
  if (R.tween) { const t = Math.min(1, (performance.now() - R.tween.t0) / 650), e = 1 - Math.pow(1 - t, 3);
    R.camera.position.lerpVectors(R.tween.from, R.tween.to, e); if (t >= 1) R.tween = null; R.dirty = true; }
  const moved = R.controls.update();
  if (R.dirty || moved) { R.renderer.render(R.scene, R.camera); R.dirty = false; }
}

/* ---------- public API ---------- */
export function attach(host, opts) {
  if (!R) create();
  R.host = host; R.onPick = opts.onPick; R.onFail = opts.onFail;
  host.querySelector(".b3d-stage").appendChild(R.wrap);
  if (R.failed) { if (R.onFail) R.onFail(); return; }
  status(R.statusText); resize();
  if (!R.loop) { R.loop = true; tick(); }
}
export function detach() { if (R) { R.loop = false; if (R.wrap.parentNode) R.wrap.parentNode.removeChild(R.wrap); R.host = null; } }
/* colors: { unitId: { c: "#rrggbb", o: 0..1 } } — anything missing shows as plain muscle */
export function setColors(colors, sel) { if (!R) return; R.colors = colors || {}; R.sel = sel || null; apply(); }
function apply() {
  if (!R || !R.ready) return;
  const base = new THREE.Color(0x6b2a34), dim = new THREE.Color(0x3b2230), any = Object.keys(R.colors).length > 0, selU = R.sel;
  Object.entries(R.unitMats).forEach(([u, m]) => {
    const k = R.colors[u], on = selU && (selU === u || (BODY.UBY[selU] ? false : BODY.UBY[u].g === selU));
    if (k) { const c = new THREE.Color(k.c); m.color.copy(base).lerp(c, 0.35 + 0.6 * (k.o == null ? 1 : k.o)); m.emissive.copy(c); m.emissiveIntensity = 0.12 + 0.28 * (k.o == null ? 1 : k.o); }
    else { m.color.copy(any ? dim : base); m.emissive.set(0); m.emissiveIntensity = 0; }
    if (on) { m.emissive.set(0xffffff); m.emissiveIntensity = 0.32; }
  });
  R.dirty = true;
}
const VIEWS = { front: [0, 0.58, 2.05], back: [0, 0.58, -2.05], left: [2.05, 0.58, 0], right: [-2.05, 0.58, 0] };
export function view(name, instant) {
  if (!R) return; if (!R.ready) { R.pendingView = name; return; }
  const h = R.height, v = VIEWS[name] || VIEWS.front;
  R.controls.target.set(0, h * 0.52, 0);
  const to = new THREE.Vector3(v[0] * h, v[1] * h, v[2] * h);
  if (instant) { R.camera.position.copy(to); R.dirty = true; } else R.tween = { from: R.camera.position.clone(), to, t0: performance.now() };
}
export function zoom(f) { if (!R || !R.ready) return; const t = R.controls.target, d = R.camera.position.clone().sub(t); const n = Math.max(R.controls.minDistance, Math.min(R.controls.maxDistance, d.length() * f)); R.camera.position.copy(t).add(d.setLength(n)); R.dirty = true; }
export function focus(unit) {
  if (!R || !R.ready || !R.units[unit]) return;
  const b = new THREE.Box3(); R.units[unit].forEach(o => b.expandByObject(o));
  const c = b.getCenter(new THREE.Vector3()), dir = R.camera.position.clone().sub(R.controls.target).normalize();
  R.controls.target.copy(c); R.tween = { from: R.camera.position.clone(), to: c.clone().add(dir.multiplyScalar(R.height * 0.95)), t0: performance.now() };
}
export function info() { return R ? { ready: R.ready, failed: !!R.failed, units: Object.keys(R.units).length, meshes: R.pick.length } : null; }
