// Fundo 3D do topo, em ecrã inteiro: a marca JHARD (J + H em traço branco sobre vidro cobalto),
// construída a partir da geometria do logótipo SVG (viewBox 48x48), rodeada por um campo de peças
// de interface (blocos, cubos e esferas nas cores da marca) que flutuam e fogem do rato.
// Carregada depois da primeira pintura (import dinâmico). Em telemóveis corre em modo "lite":
// menos peças, sem refração e com resolução menor.
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry as Geometry,
  Points,
  PointsMaterial,
  CatmullRomCurve3,
  CurvePath,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LineCurve3,
  Mesh,
  MeshPhysicalMaterial,
  Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  Plane,
  Raycaster,
  Scene,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Curve,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const GROUND = 0x0b0d11; // fundo da página (tema escuro)
const COBALT = 0x2f5bff;

export type MarkScene = { dispose: () => void; setScroll: (p: number) => void };

function roundedRect(w: number, h: number, r: number) {
  const x = w / 2, y = h / 2;
  const s = new Shape();
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.quadraticCurveTo(x, -y, x, -y + r);
  s.lineTo(x, y - r);
  s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y);
  s.quadraticCurveTo(-x, y, -x, y - r);
  s.lineTo(-x, -y + r);
  s.quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
}

const S = 2 / 48;
const P = (x: number, y: number, z: number) => new Vector3((x - 24) * S, (24 - y) * S, z);

function strokes(z: number): Curve<Vector3>[] {
  const jArc: Vector3[] = [];
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * (Math.PI / 2);
    jArc.push(P(10 + 7 * Math.cos(a), 29 + 7 * Math.sin(a), z));
  }
  const j = new CurvePath<Vector3>();
  j.add(new LineCurve3(P(17, 10, z), P(17, 29, z)));
  j.add(new CatmullRomCurve3(jArc));
  return [j, new LineCurve3(P(26, 10, z), P(26, 36, z)), new LineCurve3(P(38, 10, z), P(38, 36, z)), new LineCurve3(P(26, 23, z), P(38, 23, z))];
}

// pseudoaleatório estável: a composição é sempre a mesma
function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

type Piece = { home: Vector3; pos: Vector3; vel: Vector3; rot: Vector3; spin: Vector3; scale: Vector3; phase: number };

export function createMarkScene(canvas: HTMLCanvasElement, opts: { onReady?: () => void; lite?: boolean; poster?: boolean } = {}): MarkScene {
  const lite = !!opts.lite;
  // poster: guarda o último fotograma para poder ser exportado como imagem estática (?poster)
  const renderer = new WebGLRenderer({ canvas, antialias: !lite, powerPreference: lite ? "default" : "high-performance", preserveDrawingBuffer: !!opts.poster, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1.25 : 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.setClearColor(GROUND, 0); // transparente: o fundo animado da página aparece por trás

  const scene = new Scene();
  scene.background = null;
  const pmrem = new PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.6;

  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 12);
  const key = new DirectionalLight(0xffffff, 1.8);
  key.position.set(4, 6, 6);
  scene.add(key);

  // ---------- a marca ----------
  const mark = new Group();
  const depth = 0.42;
  const blockGeo = new ExtrudeGeometry(roundedRect(1.84, 1.84, 0.42), { depth, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: lite ? 4 : 8, curveSegments: lite ? 12 : 24 });
  blockGeo.translate(0, 0, -depth / 2);
  // cobalto brilhante, sem refração: a transmissão cria um retângulo claro sobre o fundo escuro
  const glass = new MeshPhysicalMaterial({ color: COBALT, roughness: 0.18, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.55 });
  mark.add(new Mesh(blockGeo, glass));
  const white = new MeshPhysicalMaterial({ color: 0xf1ede4, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15 });
  const zFront = depth / 2 + 0.1;
  const radius = 2.2 * S;
  const capGeo = new SphereGeometry(radius, 20, 12);
  for (const c of strokes(zFront)) {
    mark.add(new Mesh(new TubeGeometry(c, 48, radius, 16, false), white));
    for (const t of [0, 1]) {
      const cap = new Mesh(capGeo, white);
      cap.position.copy(c.getPoint(t));
      mark.add(cap);
    }
  }
  mark.scale.setScalar(1.35);
  scene.add(mark);

  // ---------- o campo de peças ----------
  const mats = [
    new MeshPhysicalMaterial({ color: 0x2a2f3a, roughness: 0.3, clearcoat: 0.8 }),
    new MeshPhysicalMaterial({ color: 0xf1ede4, roughness: 0.45 }),
    new MeshPhysicalMaterial({ color: 0x4a71ff, roughness: 0.3, clearcoat: 0.4 }),
    new MeshPhysicalMaterial({ color: COBALT, roughness: 0.22, clearcoat: 1 }),
  ];
  const slab = new ExtrudeGeometry(roundedRect(1, 1, 0.2), { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 10 });
  slab.center();
  const shapes: BufferGeometry[] = [slab, new BoxGeometry(0.7, 0.7, 0.7), new SphereGeometry(0.42, 24, 16)];
  const perGroup = lite ? 3 : 6;
  const rand = rng(7);
  const groups: { mesh: InstancedMesh; pieces: Piece[] }[] = [];
  for (let s = 0; s < shapes.length; s++) {
    for (let m = 0; m < mats.length; m++) {
      const mesh = new InstancedMesh(shapes[s], mats[m], perGroup);
      const pieces: Piece[] = [];
      for (let i = 0; i < perGroup; i++) {
        // anel à volta da marca, com profundidade variada
        const ang = rand() * Math.PI * 2;
        const rad = 2.3 + rand() * 4;
        const home = new Vector3(Math.cos(ang) * rad * 1.2, Math.sin(ang) * rad * 0.7, -1.5 - rand() * 4.5);
        const sc = s === 0 ? new Vector3(0.6 + rand() * 1.2, 0.25 + rand() * 0.45, 1) : new Vector3().setScalar(0.4 + rand() * 0.5);
        pieces.push({
          home,
          pos: home.clone(),
          vel: new Vector3(),
          rot: new Vector3(rand() * 6, rand() * 6, rand() * 6),
          spin: new Vector3((rand() - 0.5) * 0.4, (rand() - 0.5) * 0.4, (rand() - 0.5) * 0.3),
          scale: sc,
          phase: rand() * Math.PI * 2,
        });
      }
      scene.add(mesh);
      groups.push({ mesh, pieces });
    }
  }

  // ---------- partículas: faíscas cobalto que sobem devagar ----------
  const nSparks = lite ? 220 : 600;
  const sparkPos = new Float32Array(nSparks * 3);
  const sparkSpeed = new Float32Array(nSparks);
  for (let i = 0; i < nSparks; i++) {
    sparkPos[i * 3] = (rand() - 0.5) * 26;
    sparkPos[i * 3 + 1] = (rand() - 0.5) * 16;
    sparkPos[i * 3 + 2] = -2 - rand() * 10;
    sparkSpeed[i] = 0.08 + rand() * 0.25;
  }
  const sparkGeo = new Geometry();
  sparkGeo.setAttribute("position", new BufferAttribute(sparkPos, 3));
  const sparkMat = new PointsMaterial({ color: 0x8ea4ff, size: lite ? 0.06 : 0.045, transparent: true, opacity: 0.85, blending: AdditiveBlending, depthWrite: false });
  const sparks = new Points(sparkGeo, sparkMat);
  scene.add(sparks);

  // ---------- interação ----------
  const pointer = new Vector2(9, 9);
  const target = { x: 0, y: 0 };
  let scroll = 0;
  const onPointer = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    target.x = (e.clientX / window.innerWidth) * 2 - 1;
    target.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  const onLeave = () => pointer.set(9, 9);
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("pointerleave", onLeave);

  let markX = 0, markY = 0;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // computador: marca à direita; ecrãs estreitos: ao centro
    if (w / h > 1.1) { markX = 2.9; markY = 1.15; camera.position.z = 12.5; }
    else { markX = 0; markY = 0; camera.position.z = 16; }
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; loop(); });
  io.observe(canvas);
  const onVis = () => loop();
  document.addEventListener("visibilitychange", onVis);

  const ray = new Raycaster();
  const plane = new Plane(new Vector3(0, 0, 1), 3); // plano z = -3, a meio das peças
  const hit = new Vector3();
  const home = new Vector3();
  const dummy = new Object3D();

  let raf = 0, first = true, last = performance.now();
  const start = last;
  const rot = { x: 0, y: 0 };
  function frame(now: number) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = (now - start) / 1000;

    ray.setFromCamera(pointer, camera);
    const hasHit = pointer.x < 5 && ray.ray.intersectPlane(plane, hit) !== null;

    rot.y += (target.x * 0.32 - rot.y) * 0.05;
    rot.x += (target.y * 0.2 - rot.x) * 0.05;
    mark.rotation.y = rot.y + Math.sin(t * 0.5) * 0.12 + scroll * 1.2;
    mark.rotation.x = rot.x + Math.cos(t * 0.4) * 0.06 - scroll * 0.3;
    mark.position.set(markX, markY + Math.sin(t * 0.8) * 0.08 + scroll * 1.4, 0);

    for (const g of groups) {
      g.pieces.forEach((p, i) => {
        // mola para casa + flutuação + repulsão do rato
        home.set(p.home.x + markX * 0.7, p.home.y + markY + Math.sin(t * 0.7 + p.phase) * 0.25, p.home.z);
        const fx = (home.x - p.pos.x) * 2.2;
        const fy = (home.y - p.pos.y) * 2.2;
        const fz = (home.z - p.pos.z) * 2.2;
        let rx = 0, ry = 0;
        if (hasHit) {
          const dx = p.pos.x - hit.x, dy = p.pos.y - hit.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 6) { const k = (6 - d2) * 2.6; rx = dx * k; ry = dy * k; }
        }
        p.vel.x = (p.vel.x + (fx + rx) * dt) * 0.92;
        p.vel.y = (p.vel.y + (fy + ry) * dt) * 0.92;
        p.vel.z = (p.vel.z + fz * dt) * 0.92;
        p.pos.addScaledVector(p.vel, dt * 3);
        p.rot.addScaledVector(p.spin, dt + Math.hypot(p.vel.x, p.vel.y) * dt * 0.6);
        dummy.position.set(p.pos.x, p.pos.y + scroll * (2 - p.home.z * 0.3), p.pos.z);
        dummy.rotation.set(p.rot.x, p.rot.y, p.rot.z);
        dummy.scale.copy(p.scale);
        dummy.updateMatrix();
        g.mesh.setMatrixAt(i, dummy.matrix);
      });
      g.mesh.instanceMatrix.needsUpdate = true;
    }

    const sp = sparkGeo.getAttribute("position") as BufferAttribute;
    for (let i = 0; i < nSparks; i++) {
      let y = sp.getY(i) + sparkSpeed[i] * dt;
      if (y > 8) y = -8;
      sp.setY(i, y);
      sp.setX(i, sp.getX(i) + Math.sin(t * 0.3 + i) * 0.002);
    }
    sp.needsUpdate = true;
    sparks.position.y = scroll * 2;

    renderer.render(scene, camera);
    if (first) { first = false; opts.onReady?.(); }
    raf = requestAnimationFrame(frame);
  }
  function loop() {
    if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  loop();

  return {
    setScroll(p: number) { scroll = Math.max(0, Math.min(1, p)); },
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
      scene.traverse((o) => (o as Mesh).geometry?.dispose());
      [glass, white, sparkMat, ...mats].forEach((m) => m.dispose());
      groups.forEach((g) => g.mesh.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
