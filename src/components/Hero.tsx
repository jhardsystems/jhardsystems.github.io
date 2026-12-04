import { Fragment } from "react";
import { motion } from "motion/react";
import HeroMark from "./HeroMark";
import Magnetic from "./Magnetic";

const ease = [0.22, 1, 0.36, 1] as const;
const title = ["Sistemas", "à", "medida", "para", "empresas."];

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-h">
      <HeroMark />
      <div className="wrap hero__inner">
        <h1 id="hero-h" className="hero__title">
          {title.map((w, i) => (
            <Fragment key={i}>
            <span className="word-mask">
              <motion.span
                className="word"
                initial={{ y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.9, delay: 0.05 + i * 0.07, ease }}
              >
                {w}
              </motion.span>
            </span>{" "}
            </Fragment>
          ))}
        </h1>
        <motion.div className="hero__foot" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5, ease }}>
          <p className="lead">
            Sites, marcações online, formulários de pedido e painéis de gestão, desenhados a partir da forma como a sua
            empresa já trabalha. Da primeira conversa à publicação.
          </p>
          <div className="btn-row">
            <Magnetic>
              <a className="btn btn--primary" href="#orcamento">Pedir orçamento <Arrow /></a>
            </Magnetic>
            <a className="btn btn--ghost" href="#projetos">Ver os 2 projetos</a>
          </div>
        </motion.div>
      </div>
      <a className="hero__scroll" href="#caos" aria-label="Descer para a secção seguinte">
        <span />
      </a>
    </section>
  );
}

export function WindowBar({ label }: { label: string }) {
  return (
    <div className="window__bar" aria-hidden="true">
      <i /><i /><i />
      <span>{label}</span>
    </div>
  );
}

export function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
      <path d="M1 6h8M5.5 2.5 9 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
