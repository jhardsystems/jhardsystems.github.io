import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { useCopy } from "../i18n";
import { SplitText, ClipReveal } from "./Anim";
import Reveal from "./Reveal";

// A linha à esquerda dos passos enche-se à medida que a secção é lida.
export default function Process() {
  const { c } = useCopy();
  const steps = c.process.steps;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "end 0.55"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  return (
    <section className="section" id="processo" aria-labelledby="processo-h">
      <div className="wrap split">
        <div>
          <Reveal>
            <h2 id="processo-h">
              <SplitText text={c.process.h} /> <span className="muted">{c.process.muted}</span>
            </h2>
          </Reveal>
          <div className="steps" ref={ref}>
          <span className="steps__track" aria-hidden="true">
            <motion.span className="steps__fill" style={{ scaleY }} />
          </span>
          <ol className="steps__list">
            {steps.map((s, k) => (
              <li key={s.name} className="steps__item">
                <span className="steps__num" aria-hidden="true">{k + 1}</span>
                <span className="svc__name">{s.name}</span>
                <span className="svc__text">{s.text}</span>
              </li>
            ))}
          </ol>
          </div>
        </div>
        <div className="stage stage--phone">
          <ClipReveal className="clip-reveal--phone">
          <figure className="phone phone--static">
            <div className="phone__screen">
              <img src="img/oliver-telemovel-orcamento.webp" width={780} height={1688} alt={c.process.phoneAlt} loading="lazy" />
            </div>
          </figure>
          </ClipReveal>
        </div>
      </div>
    </section>
  );
}
