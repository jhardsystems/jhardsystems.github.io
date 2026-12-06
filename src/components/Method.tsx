import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useCopy } from "../i18n";


// A frase acende palavra a palavra enquanto atravessa o ecrã; volta a apagar ao subir.
export default function Method() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { c, lang } = useCopy();
  const text = c.method.text;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  const tail = words.length - c.method.accentWords; // as últimas palavras ficam no acento
  return (
    <section className="section section--method" id="metodo" aria-label={c.method.label}>
      <div className="wrap">
        <p ref={ref} className="statement">
          <span className="sr-only">{text}</span>
          {words.map((w, k) => (
            <Word key={lang + k} p={scrollYProgress} range={[k / words.length, (k + 1) / words.length]} accent={k >= tail}>
              {w}
            </Word>
          ))}
        </p>
      </div>
    </section>
  );
}

function Word({ children, p, range, accent }: { children: string; p: MotionValue<number>; range: [number, number]; accent: boolean }) {
  const opacity = useTransform(p, range, [0.18, 1]);
  return (
    <motion.span aria-hidden="true" className={accent ? "statement__accent" : undefined} style={{ opacity }}>
      {children}{" "}
    </motion.span>
  );
}
