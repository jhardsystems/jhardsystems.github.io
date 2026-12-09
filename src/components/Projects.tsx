import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { projects } from "../data";
import Reveal from "./Reveal";
import { Arrow, WindowBar } from "./Hero";
import { SplitText } from "./Anim";
import { useCopy } from "../i18n";

// Separadores (teclado: setas esquerda/direita) para alternar entre projetos.
export default function Projects() {
  const [i, setI] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const { c } = useCopy();
  const p = projects[i];
  const t = c.projects.items[p.id as keyof typeof c.projects.items];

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
              <SplitText text={c.projects.h} /> <span className="muted">{c.projects.muted}</span>
            </h2>
          </Reveal>
          <div className="tabs" role="tablist" aria-label={c.projects.tabs} onKeyDown={onKey}>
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
              <h3>{p.name}, {t.title.charAt(0).toLowerCase() + t.title.slice(1)}</h3>
              <p className="state"><span className="dot dot--amber" aria-hidden="true" />{t.state}</p>
              <dl className="facts">
                <div><dt>{c.projects.problem}</dt><dd>{t.problem}</dd></div>
                <div>
                  <dt>{c.projects.features}</dt>
                  <dd>
                    <ul>
                      {t.features.map((f, k) => (
                        <motion.li key={f} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(0.1, k * 0.03) }}>
                          {f}
                        </motion.li>
                      ))}
                    </ul>
                  </dd>
                </div>
                <div>
                  <dt>{c.projects.tech}</dt>
                  <dd className="chips">{p.tech.map((t) => <span key={t} className="chip">{t}</span>)}</dd>
                </div>
              </dl>
              <div className="btn-row project__links">
                <a className="btn btn--primary" href={p.demo} target="_blank" rel="noopener">{c.projects.demo} <Arrow /><span className="sr-only"> ({c.projects.newTab})</span></a>
                <a className="btn btn--ghost" href={p.code} target="_blank" rel="noopener">{c.projects.code}<span className="sr-only"> ({c.projects.newTab})</span></a>
              </div>
            </div>
            <div className="project__shots">
              {p.shots.map((s, k) => (
                <motion.figure
                  key={s.src}
                  className={`window window--shot window--shot-${k}`}
                  initial={{ opacity: 0, y: 24, clipPath: "inset(30% 0% 0% 0% round 14px)" }}
                  animate={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0% round 14px)" }}
                  transition={{ duration: 0.4, delay: k * 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  <WindowBar label={t.bar} />
                  <img src={s.src} width={s.w} height={s.h} alt={t.alts[k]} loading="lazy" />
                </motion.figure>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
