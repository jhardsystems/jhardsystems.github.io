import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useScroll } from "motion/react";

// Anel que segue o rato com inércia e cresce sobre links e botões. Só com rato e sem "reduzir movimento";
// o cursor normal continua visível (o anel é só um complemento).
export function Cursor() {
  const [on, setOn] = useState(false);
  const [hover, setHover] = useState(false);
  const [down, setDown] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.6 });

  useEffect(() => {
    const ok = window.matchMedia("(pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setOn(ok);
    if (!ok) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as HTMLElement;
      setHover(!!t.closest("a, button, [role=tab], .sector, input, textarea"));
    };
    const pd = () => setDown(true);
    const pu = () => setDown(false);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", pd);
    window.addEventListener("pointerup", pu);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointerup", pu);
    };
  }, [x, y]);

  if (!on) return null;
  return (
    <motion.div
      className={`cursor${hover ? " is-hover" : ""}`}
      style={{ x: sx, y: sy }}
      animate={{ scale: down ? 0.8 : hover ? 1.8 : 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
      aria-hidden="true"
    />
  );
}

// Linha fina no topo que mostra quanto da página já foi lida.
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  return <motion.div className="progress" style={{ scaleX }} aria-hidden="true" />;
}
