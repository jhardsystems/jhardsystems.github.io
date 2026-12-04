import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";

const text =
  "Antes de escrever código, a JHARD Systems quer perceber como o trabalho é feito hoje: quem recebe o pedido, onde fica anotado e o que se perde pelo caminho. O sistema é desenhado a partir daí, não de um modelo pronto.";
const strong = new Set(["não", "de", "um", "modelo", "pronto."]);

// A frase acende palavra a palavra enquanto atravessa o ecrã; volta a apagar ao subir.
export default function Method() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  const tail = words.length - 5; // as últimas cinco palavras ficam no acento
  // o ícone 3D roda e sobe ligeiramente enquanto a secção passa no ecrã
  const sec = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: secP } = useScroll({ target: sec, offset: ["start end", "end start"] });
  const rotate = useTransform(secP, [0, 1], [-10, 10]);
  const iconY = useTransform(secP, [0, 1], [60, -60]);
  return (
    <section ref={sec} className="section section--method" id="metodo" aria-label="Como cada sistema começa">
      <div className="wrap method">
        <div>
        <p className="label">Como cada sistema começa</p>
        <p ref={ref} className="statement">
          <span className="sr-only">{text}</span>
          {words.map((w, k) => (
            <Word key={k} p={scrollYProgress} range={[k / words.length, (k + 1) / words.length]} accent={k >= tail && strong.has(w)}>
              {w}
            </Word>
          ))}
        </p>
        </div>
        <motion.div className="method__icon" style={reduce ? undefined : { rotate, y: iconY }}>
          <motion.img
            src="img/jh-3d.webp"
            width={1000}
            height={1000}
            alt=""
            loading="lazy"
            animate={reduce ? undefined : { y: [0, -12, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
      </div>
    </section>
  );
}

function Word({ children, p, range, accent }: { children: string; p: MotionValue<number>; range: [number, number]; accent: boolean }) {
  const opacity = useTransform(p, range, [0.22, 1]);
  return (
    <motion.span aria-hidden="true" className={accent ? "statement__accent" : undefined} style={{ opacity }}>
      {children}{" "}
    </motion.span>
  );
}
