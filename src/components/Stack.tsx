import { useState } from "react";
import { motion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { useCopy } from "../i18n";
import { TechGrid } from "./Extras";

// Duas faixas contínuas (em sentidos opostos) com as tecnologias com que a JHARD Systems trabalha.
// Inclinam-se com a velocidade do scroll. Pausam com o rato por cima ou com o botão (teclado e toque).
export default function Stack() {
  const [paused, setPaused] = useState(false);
  const { c } = useCopy();
  const tech = c.stack.tech;
  const row = [...tech, ...tech];
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { stiffness: 120, damping: 30 });
  const skew = useTransform(vel, [-2500, 0, 2500], [8, 0, -8], { clamp: true });
  return (
    <section className={`stack${paused ? " is-paused" : ""}`} aria-label={c.stack.label}>
      <ul className="sr-only">{tech.map((t) => <li key={t}>{t}</li>)}</ul>
      <motion.div style={{ skewX: skew }} aria-hidden="true">
        <div className="stack__track">
          {row.map((t, i) => (
            <span key={i} className="stack__item">{t}<i className="stack__sep" /></span>
          ))}
        </div>
        <div className="stack__track stack__track--rev">
          {row.map((t, i) => (
            <span key={i} className="stack__item">{t}<i className="stack__sep" /></span>
          ))}
        </div>
      </motion.div>
      <div className="wrap"><TechGrid /></div>
      <button type="button" className="stack__pause" aria-pressed={paused} onClick={() => setPaused(!paused)}>
        {paused ? c.stack.resume : c.stack.pause}
      </button>
    </section>
  );
}
