import { motion } from "motion/react";
import { SplitText } from "./Anim";
import { Stats } from "./Extras";
import { useCopy } from "../i18n";

// "Porquê a JHARD?": título gigante fixo à esquerda enquanto os argumentos passam à direita.
export default function Why() {
  const { c } = useCopy();
  return (
    <section className="section why" id="porque" aria-labelledby="porque-h">
      <div className="wrap why__grid">
        <div className="why__sticky">
          <h2 id="porque-h" className="why__h"><SplitText text={c.why.h} /></h2>
          <Stats />
        </div>
        <ol className="why__list">
          {c.why.items.map((it) => (
            <motion.li
              key={it.t}
              className="why__item"
              initial={{ opacity: 0.25, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ margin: "-35% 0px -35% 0px" }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <h3>{it.t}</h3>
              <p>{it.p}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
