import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion, AnimatePresence } from "motion/react";
import { siReact, siNextdotjs, siTypescript, siJavascript, siNodedotjs, siPhp, siPython, siMysql, siPostgresql, siShopify, siTailwindcss, siThreedotjs, siGreensock, siVite, siHtml5, siGit } from "simple-icons";
import { useCopy } from "../i18n";

// Máquina de escrever: escreve e apaga, em ciclo, os tipos de trabalho (decorativo; o texto completo está no parágrafo).
export function Typewriter() {
  const { c } = useCopy();
  const words = c.hero.typing;
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const [del, setDel] = useState(false);
  useEffect(() => { setI(0); setN(0); setDel(false); }, [words]);
  useEffect(() => {
    if (reduce) return;
    const w = words[i % words.length];
    const delay = del ? 35 : n === w.length ? 1400 : 70;
    const id = setTimeout(() => {
      if (!del && n === w.length) setDel(true);
      else if (del && n === 0) { setDel(false); setI(i + 1); }
      else setN(n + (del ? -1 : 1));
    }, delay);
    return () => clearTimeout(id);
  }, [i, n, del, words, reduce]);
  const w = words[i % words.length];
  return (
    <p className="typer" aria-hidden="true">
      <span className="typer__prompt">&gt;</span> {reduce ? words.join(" · ") : w.slice(0, n)}
      <span className="typer__caret" />
    </p>
  );
}

// Número que conta de 0 até ao valor quando entra no ecrã.
function Count({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!inView || !ref.current) return;
    if (reduce) { ref.current.textContent = String(to); return; }
    const c = animate(0, to, { duration: 1.4, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => { if (ref.current) ref.current.textContent = String(Math.round(v)); } });
    return () => c.stop();
  }, [inView, to, reduce]);
  return <span ref={ref}>0</span>;
}

export function Stats() {
  const { c } = useCopy();
  return (
    <div className="stats">
      {c.stats.map((s, k) => (
        <motion.div
          key={s.label}
          className="stat glass"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: k * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="stat__n" aria-label={String(s.n)}><Count to={s.n} /></span>
          <span className="stat__label">{s.label}</span>
        </motion.div>
      ))}
    </div>
  );
}

// Grelha de tecnologias com os logótipos reais (Simple Icons, CC0). Logótipos pretos passam a creme no fundo escuro.
type Icon = { path: string; hex: string };
const ICONS: [string, Icon][] = [
  ["React", siReact], ["Next.js", siNextdotjs], ["TypeScript", siTypescript], ["JavaScript", siJavascript],
  ["Node.js", siNodedotjs], ["PHP", siPhp], ["Python", siPython], ["MySQL", siMysql],
  ["PostgreSQL", siPostgresql], ["Shopify", siShopify], ["Tailwind CSS", siTailwindcss], ["Three.js", siThreedotjs],
  ["GSAP", siGreensock], ["Vite", siVite], ["HTML5", siHtml5], ["Git", siGit],
];
export function TechGrid() {
  return (
    <ul className="techgrid">
      {ICONS.map(([name, ic], k) => {
        const dark = parseInt(ic.hex, 16) < 0x333333;
        return (
          <motion.li
            key={name}
            className="tech glass"
            initial={{ opacity: 0, scale: 0.85 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-5% 0px" }}
            transition={{ delay: (k % 8) * 0.04 + Math.floor(k / 8) * 0.12, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{ ["--brand" as string]: dark ? "#f1ede4" : `#${ic.hex}` }}
          >
            <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><path d={ic.path} fill="var(--brand)" /></svg>
            <span>{name}</span>
          </motion.li>
        );
      })}
    </ul>
  );
}

// Ecrã de carregamento com percentagem, só na primeira visita da sessão e no máximo ~1,1 s.
export function Preloader() {
  const { c } = useCopy();
  const [show, setShow] = useState(() => {
    try { return !sessionStorage.getItem("jhard-loaded") && !window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; }
  });
  const [p, setP] = useState(0);
  useEffect(() => {
    if (!show) return;
    try { sessionStorage.setItem("jhard-loaded", "1"); } catch { /* sem armazenamento */ }
    const ctl = animate(0, 100, { duration: 1.1, ease: [0.4, 0, 0.2, 1], onUpdate: (v) => setP(Math.round(v)), onComplete: () => setTimeout(() => setShow(false), 150) });
    return () => ctl.stop();
  }, [show]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="preloader" exit={{ opacity: 0, filter: "blur(8px)" }} transition={{ duration: 0.5 }} aria-hidden="true">
          <div className="preloader__n">{p}<span>%</span></div>
          <div className="preloader__bar"><i style={{ transform: `scaleX(${p / 100})` }} /></div>
          <p>{c.loading}…</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
