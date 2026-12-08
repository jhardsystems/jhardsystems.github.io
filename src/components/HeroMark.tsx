import { useEffect, useRef, useState } from "react";
import { useScroll, useMotionValueEvent } from "motion/react";
import type { MarkScene } from "../three/markScene";

// Decide como correr a cena 3D: "full" em computadores com rato, "lite" em telemóveis capazes
// (menos peças, sem refração), ou nada: com "reduzir movimento", sem WebGL2 ou em aparelhos fracos
// fica a imagem estática, que aparece logo.
function mode3D(): "full" | "lite" | null {
  if (typeof window === "undefined") return null;
  if (new URLSearchParams(location.search).has("sem3d")) return null;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  try {
    if (!document.createElement("canvas").getContext("webgl2")) return null;
  } catch {
    return null;
  }
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  if (window.matchMedia("(pointer: fine)").matches && cores >= 6) return "full";
  if (cores >= 4 && mem >= 4) return "lite";
  return null;
}

export default function HeroMark() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<MarkScene | null>(null);
  const [ready, setReady] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (v) => sceneRef.current?.setScroll(v / window.innerHeight));

  useEffect(() => {
    const mode = mode3D();
    if (!mode || !canvasRef.current) return;
    let alive = true;
    const canvas = canvasRef.current;
    // espera pela primeira pintura e por um momento livre antes de carregar o Three.js
    const idle = (cb: () => void) =>
      "requestIdleCallback" in window ? (window as Window).requestIdleCallback(cb, { timeout: 1200 }) : setTimeout(cb, 300);
    idle(() => {
      import("../three/markScene").then(({ createMarkScene }) => {
        if (!alive) return;
        sceneRef.current = createMarkScene(canvas, { lite: mode === "lite", poster: new URLSearchParams(location.search).has("poster"), onReady: () => alive && setReady(true) });
      });
    });
    return () => {
      alive = false;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  return (
    <div className="mark3d" aria-hidden="true">
      <img className={`mark3d__poster${ready ? " is-hidden" : ""}`} src="img/jh-3d.webp" width={1000} height={1000} alt="" fetchPriority="low" />
      <canvas ref={canvasRef} className={`mark3d__canvas${ready ? " is-ready" : ""}`} />
    </div>
  );
}
