import { motion, useReducedMotion, type Variants } from "motion/react";
import { Fragment, type ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

// Título que sobe letra a letra quando entra no ecrã (uma vez). O texto real fica para leitores de ecrã.
export function SplitText({ text, by = "char" }: { text: string; by?: "char" | "word" }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  const parent: Variants = { hidden: {}, show: { transition: { staggerChildren: by === "char" ? 0.022 : 0.06 } } };
  const child: Variants = {
    hidden: reduce ? { opacity: 0 } : { y: "110%", rotate: 4 },
    show: reduce ? { opacity: 1, transition: { duration: 0.3 } } : { y: "0%", rotate: 0, transition: { duration: 0.8, ease } },
  };
  return (
    <motion.span className="splt" initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px 0px -12% 0px" }} variants={parent} key={text}>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <Fragment key={i}>
        <span className="splt__word" aria-hidden="true">
          {(by === "char" ? [...w] : [w]).map((ch, k) => (
            <span key={k} className="splt__mask">
              <motion.span className="splt__char" variants={child}>{ch}</motion.span>
            </span>
          ))}
        </span>
        {i < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </motion.span>
  );
}

// Moldura que se revela de baixo para cima (máscara) com um ligeiro zoom do conteúdo.
export function ClipReveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={`clip-reveal ${className}`}
      initial={{ clipPath: "inset(18% 6% 0% 6% round 22px)", opacity: 0.4 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 0px)", opacity: 1 }}
      viewport={{ once: true, margin: "0px 0px -15% 0px" }}
      transition={{ duration: 1.1, delay, ease }}
    >
      {children}
    </motion.div>
  );
}
