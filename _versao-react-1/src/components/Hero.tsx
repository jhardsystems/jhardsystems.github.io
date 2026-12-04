import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { PointerEvent } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  const reduce = useReducedMotion();
  // paralaxe leve: as janelas seguem o ponteiro alguns píxeis, cada uma a uma profundidade
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 20 });
  const sy = useSpring(my, { stiffness: 120, damping: 20 });
  const backX = useTransform(sx, (v) => v * -6);
  const backY = useTransform(sy, (v) => v * -6);
  const frontX = useTransform(sx, (v) => v * 10);
  const frontY = useTransform(sy, (v) => v * 10);
  const phoneX = useTransform(sx, (v) => v * 18);
  const phoneY = useTransform(sy, (v) => v * 18);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => { mx.set(0); my.set(0); };

  const line = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease },
  });

  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="wrap hero__grid">
        <div className="hero__text">
          <motion.p className="kicker" {...line(0)}>
            <span className="dot" aria-hidden="true" />2 projetos desenvolvidos em 2026
          </motion.p>
          <motion.h1 id="hero-h" {...line(0.08)}>
            Sistemas à medida para empresas
          </motion.h1>
          <motion.p className="lead" {...line(0.16)}>
            Sites, marcações online, formulários de pedido e painéis de gestão, desenhados a partir da forma como a sua
            empresa já trabalha, da primeira conversa à publicação.
          </motion.p>
          <motion.div className="btn-row" {...line(0.24)}>
            <a className="btn btn--primary" href="#orcamento">
              Pedir orçamento <Arrow />
            </a>
            <a className="btn btn--ghost" href="#projetos">Ver os projetos</a>
          </motion.div>
        </div>

        <div className="showcase" onPointerMove={onMove} onPointerLeave={onLeave}>
          <motion.figure
            className="window window--back"
            style={{ x: backX, y: backY }}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease }}
          >
            <WindowBar label="doublea · marcações" />
            <img src="img/doublea-marcacao.webp" width={1440} height={600} alt="Os quatro passos da marcação online da barbearia DoubleA" />
          </motion.figure>
          <motion.figure
            className="window window--front"
            style={{ x: frontX, y: frontY }}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease }}
          >
            <WindowBar label="oliverpainting · início" />
            <img src="img/oliver-inicio.webp" width={1440} height={900} alt="Página inicial do site da Oliver Painting no computador" fetchPriority="high" />
          </motion.figure>
          <motion.figure
            className="phone"
            style={{ x: phoneX, y: phoneY }}
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4, ease }}
          >
            {/* o ecrã do telemóvel percorre a página inicial da Oliver Painting, como se alguém a lesse */}
            <div className="phone__screen">
              <img className="phone__scroll" src="img/oliver-telemovel-longo.webp" width={390} height={1688} alt="O site da Oliver Painting a ser percorrido num telemóvel" />
            </div>
          </motion.figure>
        </div>
      </div>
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
