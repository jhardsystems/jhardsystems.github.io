// Scroll suave com Lenis, sincronizado com o GSAP ScrollTrigger.
// Não arranca com "reduzir movimento"; nos ecrãs táteis o Lenis deixa o scroll nativo (comportamento por omissão).
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (lenis || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  // links internos (#secção): o Lenis não usa scroll-padding, por isso desconta a altura do cabeçalho
  const onClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || !lenis) return;
    const id = a.getAttribute("href")!;
    const target = id === "#top" ? 0 : document.querySelector<HTMLElement>(id);
    if (target === null) return;
    e.preventDefault();
    const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav")) || 72;
    lenis.scrollTo(target, { offset: target === 0 ? 0 : -nav - 16 });
    history.replaceState(null, "", id === "#top" ? location.pathname + location.search : id);
  };
  document.addEventListener("click", onClick);

  return () => {
    document.removeEventListener("click", onClick);
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

// o menu do telemóvel para e retoma o scroll suave
export const stopScroll = () => lenis?.stop();
export const resumeScroll = () => lenis?.start();
