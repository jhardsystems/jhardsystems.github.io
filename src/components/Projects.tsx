import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { projects } from "../data";
import Reveal from "./Reveal";
import { WindowBar } from "./Hero";

// Separadores (teclado: setas esquerda/direita) para alternar entre projetos.
export default function Projects() {
  const [i, setI] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const p = projects[i];

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = (i + (e.key === "ArrowRight" ? 1 : -1) + projects.length) % projects.length;
    setI(n);
    tabs.current[n]?.focus();
  };

  return (
    <section className="section" id="projetos" aria-labelledby="projetos-h">
      <div className="wrap">
        <div className="section-head section-head--row">
          <Reveal>
            <h2 id="projetos-h">
              Projetos recentes. <span className="muted">Dois sistemas desenvolvidos em 2026.</span>
            </h2>
          </Reveal>
          <div className="tabs" role="tablist" aria-label="Projetos" onKeyDown={onKey}>
            {projects.map((pr, k) => (
              <button
                key={pr.id}
                ref={(el) => { tabs.current[k] = el; }}
                role="tab"
                id={`tab-${pr.id}`}
                aria-selected={k === i}
                aria-controls={`painel-${pr.id}`}
                tabIndex={k === i ? 0 : -1}
                className="tab"
                onClick={() => setI(k)}
              >
                {k === i && <motion.span layoutId="tab-bg" className="tab__bg" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                <span className="tab__label">{pr.name}</span>
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={p.id}
            id={`painel-${p.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${p.id}`}
            className="project split"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="project__text">
              <h3>{p.name}, {p.title.charAt(0).toLowerCase() + p.title.slice(1)}</h3>
              <p className="state"><span className="dot dot--amber" aria-hidden="true" />{p.state}</p>
              <dl className="facts">
                <div><dt>Problema</dt><dd>{p.problem}</dd></div>
                <div>
                  <dt>Funcionalidades</dt>
                  <dd>
                    <ul>
                      {p.features.map((f, k) => (
                        <motion.li key={f} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(0.1, k * 0.03) }}>
                          {f}
                        </motion.li>
                      ))}
                    </ul>
                  </dd>
                </div>
                <div>
                  <dt>Tecnologias</dt>
                  <dd className="chips">{p.tech.map((t) => <span key={t} className="chip">{t}</span>)}</dd>
                </div>
              </dl>
            </div>
            <div className="project__shots">
              {p.shots.map((s, k) => (
                <motion.figure
                  key={s.src}
                  className={`window window--shot window--shot-${k}`}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: k * 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  <WindowBar label={p.url} />
                  <img src={s.src} width={s.w} height={s.h} alt={s.alt} loading="lazy" />
                </motion.figure>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
