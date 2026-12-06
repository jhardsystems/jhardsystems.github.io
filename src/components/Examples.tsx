import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import Reveal from "./Reveal";
import { useCopy } from "../i18n";

// Três pequenas interfaces que mostram, a funcionar, o que um sistema muda no dia a dia.
// Só animam enquanto estão no ecrã e param com "reduzir movimento".
export default function Examples() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px -20% 0px" });
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const live = inView && !reduce && !paused;

  return (
    <section className="section section--alt" id="exemplos" aria-labelledby="exemplos-h">
      <div className="wrap">
        <div className="section-head section-head--row">
          <Reveal>
            <h2 id="exemplos-h">
              Três tarefas que um sistema simplifica. <span className="muted">Exemplos de situações comuns em empresas de serviços.</span>
            </h2>
          </Reveal>
          {!reduce && (
            <button type="button" className="btn btn--ghost btn--small" onClick={() => setPaused(!paused)} aria-pressed={paused}>
              {paused ? "Retomar animações" : "Pausar animações"}
            </button>
          )}
        </div>
        <div className="cards" ref={ref}>
          <article className="card">
            <h3>Organiza pedidos dispersos</h3>
            <p>Pedidos que chegam por telefone, email e mensagens passam a entrar por um só formulário, com os mesmos campos e um estado.</p>
            <Inbox live={live} />
          </article>
          <article className="card">
            <h3>Tira confirmações das mãos da equipa</h3>
            <p>O cliente vê as horas livres sem telefonar e recebe uma referência. O sistema impede duas marcações à mesma hora.</p>
            <Slots live={live} />
          </article>
          <article className="card">
            <h3>Responde com a informação à frente</h3>
            <p>Quem atende vê o serviço pedido, a localização e as notas do cliente antes de responder, sem ter de voltar a perguntar.</p>
            <Summary live={live} />
          </article>
        </div>
      </div>
    </section>
  );
}

function useTick(live: boolean, ms: number) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setT((x) => x + 1), ms);
    return () => clearInterval(id);
  }, [live, ms]);
  return t;
}


export function Inbox({ live }: { live: boolean }) {
  const { c } = useCopy();
  const { channels, states } = c.widgets;
  const t = useTick(live, 2400);
  const top = 12 + t;
  const rows = [0, 1, 2].map((k) => ({ n: top - k, state: states[k], from: channels[(top - k) % 3] }));
  return (
    <div className="ui" role="img" aria-label={c.widgets.inboxLabel}>
      <div className="ui__chips">
        {channels.map((c, k) => (
          <span key={c} className={`ui__chip${(top % 3) === k ? " is-on" : ""}`}>{c}</span>
        ))}
      </div>
      <ul className="ui__list">
        <AnimatePresence initial={false} mode="popLayout">
          {rows.map((r) => (
            <motion.li key={r.n} layout initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              <span>{c.widgets.request} {r.n} <small>· {r.from}</small></span>
              <span className={`pill${r.state === states[0] ? " pill--new" : ""}`}>{r.state}</span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

const hours = ["09:30", "10:00", "10:30"];
const startTaken = new Set(["0-0", "0-2", "1-1", "2-0", "2-1"]);
const freeOrder = ["0-1", "1-0", "1-2", "2-2"];

export function Slots({ live }: { live: boolean }) {
  const { c } = useCopy();
  const days = c.widgets.days;
  const t = useTick(live, 1600);
  const step = t % (freeOrder.length + 2); // reserva uma a uma e depois recomeça
  const taken = new Set(startTaken);
  freeOrder.slice(0, Math.min(step, freeOrder.length)).forEach((k) => taken.add(k));
  const justBooked = step > 0 && step <= freeOrder.length ? freeOrder[step - 1] : "";
  return (
    <div className="ui" role="img" aria-label={c.widgets.slotsLabel}>
      <div className="ui__days">
        {days.map((d, di) => (
          <div key={d}>
            <b>{d}</b>
            {hours.map((h, hi) => {
              const k = `${di}-${hi}`;
              const off = taken.has(k);
              return (
                <motion.span
                  key={k}
                  className={`slot${off ? " slot--off" : ""}${k === justBooked ? " slot--now" : ""}`}
                  animate={k === justBooked ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                  transition={{ duration: 0.4 }}
                >
                  {h}
                </motion.span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}


export function Summary({ live }: { live: boolean }) {
  const { c } = useCopy();
  const fields = c.widgets.fields;
  const t = useTick(live, 90);
  const total = fields.reduce((n, [, v]) => n + v.length, 0);
  const cycle = total + 30; // escreve tudo, espera e recomeça
  let left = live ? t % cycle : total;
  return (
    <div className="ui" role="img" aria-label={c.widgets.summaryLabel}>
      <dl className="ui__sum">
        {fields.map(([k, v]) => {
          const shown = v.slice(0, Math.max(0, left));
          const typing = left > 0 && left < v.length;
          left -= v.length;
          return (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{shown}{typing && <span className="caret" aria-hidden="true" />}&nbsp;</dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
