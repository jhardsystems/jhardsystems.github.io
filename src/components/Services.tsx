import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { services } from "../data";
import Reveal from "./Reveal";
import { WindowBar } from "./Hero";
import { SplitText, ClipReveal } from "./Anim";
import { useCopy } from "../i18n";

// Lista de serviços: passar o rato, focar com o teclado ou tocar num serviço troca a captura à direita.
export default function Services() {
  const [i, setI] = useState(0);
  const { c } = useCopy();
  const s = services[i];
  const t = c.services.items;
  return (
    <section className="section" id="servicos" aria-labelledby="servicos-h">
      <div className="wrap split">
        <div>
          <Reveal>
            <h2 id="servicos-h">
              <SplitText text={c.services.h} /> <span className="muted">{c.services.muted}</span>
            </h2>
          </Reveal>
          <ul className="svc" role="list">
            {services.map((_sv, k) => (
              <li key={k}>
                <button
                  type="button"
                  className={`svc__item${k === i ? " is-active" : ""}`}
                  aria-pressed={k === i}
                  onMouseEnter={() => setI(k)}
                  onFocus={() => setI(k)}
                  onClick={() => setI(k)}
                >
                  {k === i && <motion.span layoutId="svc-hl" className="svc__hl" transition={{ type: "spring", stiffness: 420, damping: 38 }} />}
                  <span className="svc__body">
                    <span className="svc__name">{t[k].name}</span>
                    <span className="svc__text">{t[k].text}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="stage">
          <ClipReveal>
          <figure className="window window--stage">
            <WindowBar label={t[i].name.toLowerCase()} />
            <div className="window__view">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.img
                  key={s.img}
                  src={s.img}
                  alt={t[i].name}
                  loading="lazy"
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 1 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                />
              </AnimatePresence>
            </div>
          </figure>
          </ClipReveal>
        </div>
      </div>
    </section>
  );
}
