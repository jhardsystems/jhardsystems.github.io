import { useEffect, useRef } from "react";

// Fundo animado de toda a página, com aspeto de vídeo: "tinta" líquida em tons de cobalto que flui devagar,
// reage ao rato e muda de lugar com o scroll. É um shader WebGL leve (sem ficheiro de vídeo): desenha a
// metade da resolução, pára quando a aba está oculta e, com "reduzir movimento", desenha só um fotograma.
const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `
precision mediump float;
uniform vec2 r; uniform float t; uniform vec2 m; uniform float s;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*n(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / r.xy;
  vec2 p = (gl_FragCoord.xy - 0.5*r.xy) / r.y;
  p.y += s * 1.6;
  float tt = t * 0.07;
  vec2 q = vec2(fbm(p*1.4 + tt), fbm(p*1.4 - tt + 3.1));
  vec2 w = vec2(fbm(p*1.6 + 2.2*q + vec2(1.7, 9.2) + tt*1.3), fbm(p*1.6 + 2.2*q + vec2(8.3, 2.8) - tt));
  w += (m - 0.5) * 0.35;
  float f = fbm(p*1.2 + 2.6*w);
  vec3 ink = vec3(0.043, 0.051, 0.067);
  vec3 deep = vec3(0.07, 0.13, 0.5);
  vec3 cob = vec3(0.18, 0.36, 1.0);
  vec3 ice = vec3(0.56, 0.64, 1.0);
  vec3 col = mix(ink, deep, smoothstep(0.2, 0.7, f));
  col = mix(col, cob, smoothstep(0.55, 0.95, f) * 0.85);
  col = mix(col, ice, smoothstep(0.82, 1.05, f + length(w)*0.15) * 0.35);
  float vig = smoothstep(1.25, 0.25, length(uv - 0.5) * 1.6);
  col = mix(ink, col, 0.95 * vig + 0.2);
  // estrelas: uma por célula, com cintilação
  vec2 sp = gl_FragCoord.xy / r.y * 90.0 + vec2(0.0, s * 40.0);
  vec2 cell = floor(sp); vec2 fr = fract(sp) - 0.5;
  float rnd = h(cell);
  float star = step(0.965, rnd) * smoothstep(0.09, 0.0, length(fr - (vec2(h(cell+1.3), h(cell+7.1)) - 0.5) * 0.6));
  star *= 0.55 + 0.45 * sin(t * (1.5 + rnd * 3.0) + rnd * 40.0);
  col += vec3(0.75, 0.82, 1.0) * star;
  // estrelas cadentes: riscos diagonais que atravessam o ecrã de vez em quando
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float per = 7.0 + fk * 3.0;
    float ph = fract((t + fk * 2.7) / per);
    vec2 head = vec2(1.25 - ph * 2.2 + fk * 0.35, 0.95 - ph * 1.3 + fk * 0.12);
    vec2 d = normalize(vec2(-1.0, -0.6));
    vec2 rel = uv * vec2(r.x / r.y, 1.0) - head * vec2(r.x / r.y, 1.0);
    float along = dot(rel, -d);
    float across = abs(dot(rel, vec2(-d.y, d.x)));
    float tail = smoothstep(0.35, 0.0, along) * step(0.0, along);
    float m = tail * smoothstep(0.004, 0.0, across) * smoothstep(0.0, 0.08, ph) * smoothstep(0.55, 0.3, ph);
    col += vec3(0.7, 0.8, 1.0) * m * 1.2;
  }
  col += (h(gl_FragCoord.xy + t) - 0.5) * 0.035;
  gl_FragColor = vec4(col, 1.0);
}`;

export default function BgFlow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const gl = c.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;
    const sh = (type: number, src: string) => { const o = gl.createShader(type)!; gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, "r"), uT = gl.getUniformLocation(prog, "t"), uM = gl.getUniformLocation(prog, "m"), uS = gl.getUniformLocation(prog, "s");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const scale = coarse ? 0.35 : 0.5; // meia resolução: o fundo é desfocado por natureza
    const resize = () => {
      c.width = Math.max(1, Math.round(innerWidth * scale));
      c.height = Math.max(1, Math.round(innerHeight * scale));
      gl.viewport(0, 0, c.width, c.height);
      gl.uniform2f(uR, c.width, c.height);
    };
    resize();
    window.addEventListener("resize", resize);

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const onMove = (e: PointerEvent) => { mouse.tx = e.clientX / innerWidth; mouse.ty = 1 - e.clientY / innerHeight; };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0, last = 0;
    const start = performance.now();
    const draw = (now: number) => {
      raf = 0;
      if (document.hidden) return;
      // ~30 fotogramas por segundo chegam para um fundo lento
      if (now - last > 32) {
        last = now;
        mouse.x += (mouse.tx - mouse.x) * 0.05;
        mouse.y += (mouse.ty - mouse.y) * 0.05;
        const maxS = Math.max(1, document.documentElement.scrollHeight - innerHeight);
        gl.uniform1f(uT, reduce ? 12 : (now - start) / 1000);
        gl.uniform2f(uM, mouse.x, mouse.y);
        gl.uniform1f(uS, scrollY / maxS);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        c.classList.add("is-ready");
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    const loop = () => { if (!raf) raf = requestAnimationFrame(draw); };
    loop();
    const onVis = () => loop();
    document.addEventListener("visibilitychange", onVis);
    const onScroll = () => { if (reduce) loop(); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);
  return <canvas ref={ref} className="bgflow" aria-hidden="true" />;
}
