import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { services } from "../data";
import Reveal from "./Reveal";
import { WindowBar } from "./Hero";

// Lista de serviços: passar o rato, focar com o teclado ou tocar num serviço troca a captura à direita.
export default function Services() {
  const [i, setI] = useState(0);
  const s = services[i];
  return (
    <section className="section" id="servicos" aria-labelledby="servicos-h">
      <div className="wrap split">
        <div>
          <Reveal>
            <h2 id="servicos-h">
              Serviços para empresas. <span className="muted">Cada um parte do trabalho feito à mão.</span>
            </h2>
          </Reveal>
          <ul className="svc" role="list">
            {services.map((sv, k) => (
              <li key={sv.name}>
                <button
                  type="button"
                  className={`svc__item${k === i ? " is-active" : ""}`}
                  aria-pressed={k === i}
                  onMouseEnter={() => setI(k)}
                  onFocus={() => setI(k)}
                  onClick={() => setI(k)}
                >
                  {k === i && <motion.span layoutId="svc-bar" className="svc__bar" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  <span className="svc__num">{String(k + 1).padStart(2, "0")}</span>
                  <span className="svc__body">
                    <span className="svc__name">{sv.name}</span>
                    <span className="svc__text">{sv.text}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="stage">
          <figure className="window window--stage">
            <WindowBar label={s.name.toLowerCase()} />
            <div className="window__view">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.img
                  key={s.img}
                  src={s.img}
                  alt={s.alt}
                  loading="lazy"
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                />
              </AnimatePresence>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
