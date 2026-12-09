// Cena 3D do topo: um crachá da JHARD Systems pendurado num cordão, que balança com o "vento",
// reage ao scroll e pode ser agarrado e atirado com o rato (física simples de corda, sem bibliotecas extra).
// A frente do crachá é desenhada num canvas: marca JH, nome, áreas de trabalho e um QR code para o WhatsApp.
// Carregada depois da primeira pintura (import dinâmico). Em telemóveis corre em modo "lite".
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  PMREMGenerator,
  Raycaster,
  RepeatWrapping,
  Scene,
  Shape,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import QRCode from "qrcode";

export type MarkScene = { dispose: () => void; setScroll: (p: number) => void };

const INK = "#0b0d11";
const COBALT = "#2f5bff";
const CREAM = "#f1ede4";
const WA = "https://wa.me/351928411213";

function roundedRect(w: number, h: number, r: number) {
  const x = w / 2, y = h / 2;
  const s = new Shape();
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r);
  s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y);
  s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// Desenha a marca J+H (mesmos traços do SVG 48x48) num canvas
function drawMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const k = size / 48;
  ctx.save();
  ctx.translate(x, y);
  rr(ctx, 0, 0, size, size, size * 0.22);
  ctx.fillStyle = COBALT; ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 4.4 * k; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(17 * k, 10 * k); ctx.lineTo(17 * k, 29 * k); ctx.arc(10 * k, 29 * k, 7 * k, 0, Math.PI / 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26 * k, 10 * k); ctx.lineTo(26 * k, 36 * k); ctx.moveTo(38 * k, 10 * k); ctx.lineTo(38 * k, 36 * k); ctx.moveTo(26 * k, 23 * k); ctx.lineTo(38 * k, 23 * k); ctx.stroke();
  ctx.restore();
}

async function badgeTexture(): Promise<HTMLCanvasElement> {
  const W = 1024, H = 1440;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d")!;
  try { await Promise.all([document.fonts.load("400 120px Anton"), document.fonts.load("600 40px 'Schibsted Grotesk Variable'")]); } catch { /* usa as letras de reserva */ }
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#151a2b"); g.addColorStop(0.55, INK); g.addColorStop(1, "#0f1a4a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(241,237,228,.05)"; ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  rr(ctx, W / 2 - 90, 40, 180, 34, 17); ctx.fillStyle = "#05060a"; ctx.fill();
  drawMark(ctx, 80, 130, 150);
  ctx.fillStyle = CREAM; ctx.font = "400 112px Anton, Impact, sans-serif"; ctx.textBaseline = "alphabetic";
  ctx.fillText("JHARD", 262, 218);
  ctx.fillStyle = "#8ea4ff"; ctx.font = "600 44px 'Schibsted Grotesk Variable', system-ui, sans-serif";
  ctx.fillText("SYSTEMS", 266, 272);
  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, WA, { width: 560, margin: 1, color: { dark: "#0b0d11", light: "#f1ede4" } });
  rr(ctx, W / 2 - 300, 360, 600, 600, 36); ctx.fillStyle = CREAM; ctx.fill();
  ctx.drawImage(qr, W / 2 - 280, 380, 560, 560);
  rr(ctx, W / 2 - 62, 660 - 62, 124, 124, 26); ctx.fillStyle = CREAM; ctx.fill();
  drawMark(ctx, W / 2 - 50, 660 - 50, 100);
  ctx.textAlign = "center";
  ctx.fillStyle = CREAM; ctx.font = "400 96px Anton, Impact, sans-serif";
  ctx.fillText("WHATSAPP", W / 2, 1090);
  ctx.fillStyle = "rgba(241,237,228,.7)"; ctx.font = "500 38px 'Schibsted Grotesk Variable', system-ui, sans-serif";
  ctx.fillText("Sites · Lojas · Marcações · Painéis", W / 2, 1160);
  ctx.fillStyle = COBALT; ctx.fillRect(0, H - 150, W, 150);
  ctx.fillStyle = "#fff"; ctx.font = "400 64px Anton, Impact, sans-serif";
  ctx.fillText("SOFTWARE À MEDIDA", W / 2, H - 52);
  return c;
}

function lanyardTexture(): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 64;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = COBALT; ctx.fillRect(0, 0, 1024, 64);
  ctx.fillStyle = "#fff"; ctx.font = "600 34px 'Schibsted Grotesk Variable', system-ui, sans-serif"; ctx.textBaseline = "middle";
  for (let x = 10; x < 1024; x += 340) ctx.fillText("JHARD SYSTEMS  •", x, 34);
  return c;
}

export function createMarkScene(canvas: HTMLCanvasElement, opts: { onReady?: () => void; lite?: boolean; poster?: boolean } = {}): MarkScene {
  const lite = !!opts.lite;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.poster, powerPreference: lite ? "default" : "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1.5 : 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.5;
  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 14);
  const key = new DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 5, 6);
  scene.add(key);

  // ---------- crachá ----------
  const CW = 2.3, CH = 3.24, CD = 0.06;
  const badge = new Group();
  const bodyGeo = new ExtrudeGeometry(roundedRect(CW, CH, 0.16), { depth: CD, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 10 });
  bodyGeo.translate(0, 0, -CD / 2);
  const bodyMat = new MeshPhysicalMaterial({ color: 0x0e1220, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1 });
  badge.add(new Mesh(bodyGeo, bodyMat));
  const faceMat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
  const face = new Mesh(new PlaneGeometry(CW - 0.04, CH - 0.04), faceMat);
  face.position.z = CD / 2 + 0.021;
  badge.add(face);
  const backMat = new MeshStandardMaterial({ color: 0x2f5bff, roughness: 0.5 });
  const back = new Mesh(new PlaneGeometry(CW - 0.04, CH - 0.04), backMat);
  back.rotation.y = Math.PI; back.position.z = -CD / 2 - 0.021;
  badge.add(back);
  const clipMat = new MeshPhysicalMaterial({ color: 0xc9ced8, metalness: 1, roughness: 0.25 });
  const clip = new Mesh(new BoxGeometry(0.5, 0.26, 0.12), clipMat);
  clip.position.set(0, CH / 2 + 0.06, 0);
  badge.add(clip);
  scene.add(badge);

  let faceTex: CanvasTexture | null = null;
  badgeTexture().then((c) => {
    faceTex = new CanvasTexture(c);
    faceTex.colorSpace = SRGBColorSpace;
    faceTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    faceMat.map = faceTex; faceMat.needsUpdate = true;
  });

  // ---------- cordão (fita) ----------
  const N = lite ? 12 : 16;
  const ropeLen = 3.4;
  const seg = ropeLen / (N - 1);
  const pts = Array.from({ length: N }, () => new Vector3());
  const prev = pts.map((p) => p.clone());
  const strap = new BufferGeometry();
  const pos = new Float32Array(N * 2 * 3);
  const uv = new Float32Array(N * 2 * 2);
  const idx: number[] = [];
  for (let i = 0; i < N; i++) {
    const v = (i / (N - 1)) * 6;
    uv.set([0, v, 1, v], i * 4);
    if (i < N - 1) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  strap.setAttribute("position", new BufferAttribute(pos, 3));
  strap.setAttribute("uv", new BufferAttribute(uv, 2));
  strap.setIndex(idx);
  const lt = new CanvasTexture(lanyardTexture());
  lt.colorSpace = SRGBColorSpace; lt.wrapS = lt.wrapT = RepeatWrapping; lt.center.set(0.5, 0.5); lt.rotation = Math.PI / 2; lt.minFilter = LinearFilter;
  const strapMat = new MeshBasicMaterial({ map: lt, side: DoubleSide });
  const strapMesh = new Mesh(strap, strapMat);
  strapMesh.frustumCulled = false;
  scene.add(strapMesh);

  // ---------- interação ----------
  const anchor = new Vector3(0, 6, 0);
  let scroll = 0;
  let dragging = false;
  const grab = new Vector3();
  const target = new Vector3();
  const ray = new Raycaster();
  const ndc = new Vector2();
  const plane = new Plane(new Vector3(0, 0, 1), 0);
  const toNdc = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  };
  const onDown = (e: PointerEvent) => {
    toNdc(e);
    ray.setFromCamera(ndc, camera);
    if (ray.intersectObject(badge, true).length) {
      dragging = true;
      ray.ray.intersectPlane(plane, grab);
      grab.sub(pts[N - 1]);
      target.copy(pts[N - 1]);
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    }
  };
  const onMove = (e: PointerEvent) => {
    toNdc(e);
    ray.setFromCamera(ndc, camera);
    if (dragging) {
      ray.ray.intersectPlane(plane, target);
      target.sub(grab);
    } else if (e.pointerType === "mouse") {
      canvas.style.cursor = ray.intersectObject(badge, true).length ? "grab" : "";
    }
  };
  const onUp = () => { dragging = false; canvas.style.cursor = ""; };
  canvas.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerup", onUp);

  let placed = false;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const halfW = halfH * camera.aspect;
    // computador: crachá à direita; ecrãs estreitos: ao centro
    anchor.set(w / h > 1.1 ? halfW * 0.45 : 0, halfH + 0.3, 0);
    if (!placed) {
      placed = true;
      // começa inclinado para um lado, para cair e balançar ao entrar
      pts.forEach((p, i) => { p.set(anchor.x + i * seg * 0.55, anchor.y - i * seg * 0.8, 0); prev[i].copy(p); });
    }
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; loop(); });
  io.observe(canvas);
  const onVis = () => loop();
  document.addEventListener("visibilitychange", onVis);

  const tmp = new Vector3();
  const side = new Vector3();
  const top = new Vector3();
  function step(dt: number, t: number) {
    const g = -16;
    const wind = Math.sin(t * 0.7) * 0.8 + Math.sin(t * 1.9) * 0.3;
    for (let i = 1; i < N; i++) {
      const p = pts[i];
      tmp.copy(p).sub(prev[i]).multiplyScalar(0.985);
      prev[i].copy(p);
      p.add(tmp);
      p.y += g * dt * dt;
      p.x += wind * dt * dt * (i / N) * 2;
      p.z += Math.cos(t * 0.9 + i * 0.3) * dt * dt * 0.8;
    }
    top.copy(anchor); top.y += scroll * 3;
    for (let k = 0; k < 14; k++) {
      pts[0].copy(top);
      if (dragging) pts[N - 1].lerp(target, 0.4);
      for (let i = 0; i < N - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        tmp.copy(b).sub(a);
        const d = tmp.length() || 1e-6;
        const diff = (d - seg) / d;
        if (i === 0) b.addScaledVector(tmp, -diff);
        else { a.addScaledVector(tmp, diff * 0.5); b.addScaledVector(tmp, -diff * 0.5); }
      }
    }
    pts[0].copy(top);
  }

  let raf = 0, first = true, last = performance.now();
  const start = last;
  function frame(now: number) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(1 / 30, (now - last) / 1000);
    last = now;
    const t = (now - start) / 1000;
    step(dt, t);

    // crachá pendurado na ponta do cordão, a rodar com a direção do último segmento
    const end = pts[N - 1];
    tmp.copy(end).sub(pts[N - 3]).normalize();
    const angle = Math.atan2(tmp.x, -tmp.y);
    const vx = end.x - prev[N - 1].x;
    badge.rotation.set(Math.sin(t * 0.6) * 0.06, vx * 6 + Math.sin(t * 0.5) * 0.3, angle * 0.9);
    badge.position.set(end.x + Math.sin(angle) * (CH / 2 + 0.18), end.y - Math.cos(angle) * (CH / 2 + 0.18), end.z);

    // fita: dois vértices por ponto, afastados na perpendicular
    const w = 0.22;
    for (let i = 0; i < N; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
      tmp.copy(b).sub(a).normalize();
      side.set(-tmp.y, tmp.x, 0).multiplyScalar(w / 2);
      const p = pts[i];
      pos.set([p.x + side.x, p.y + side.y, p.z, p.x - side.x, p.y - side.y, p.z], i * 6);
    }
    strap.attributes.position.needsUpdate = true;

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
      io.disconnect(); ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("visibilitychange", onVis);
      scene.traverse((o) => (o as Mesh).geometry?.dispose());
      [bodyMat, faceMat, backMat, clipMat, strapMat].forEach((m) => m.dispose());
      faceTex?.dispose(); lt.dispose();
      envRT.dispose(); pmrem.dispose(); renderer.dispose();
    },
  };
}
