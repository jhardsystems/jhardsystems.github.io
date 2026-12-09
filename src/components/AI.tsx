import { motion } from "motion/react";
import { useCopy } from "../i18n";
import { SplitText, ClipReveal } from "./Anim";

const imgs = ["img/ia-agente.webp", "img/ia-chatbot.webp", "img/ia-automacoes.webp"];

// Automação e IA: agentes no WhatsApp, chatbots no site e automações, cada um com a sua imagem.
export default function AI() {
  const { c } = useCopy();
  return (
    <section className="section ai" id="ia" aria-labelledby="ia-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="ia-h"><SplitText text={c.ai.h} /> <span className="muted">{c.ai.muted}</span></h2>
        </div>
        <div className="ai__grid">
          {c.ai.items.map((it, k) => (
            <motion.article
              key={it.t}
              className="ai__card glass"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ delay: k * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <ClipReveal delay={k * 0.1}>
                <div className="ai__media">
                  <img src={imgs[k]} alt={c.ai.alts[k]} width={1200} height={800} loading="lazy" />
                </div>
              </ClipReveal>
              <h3>{it.t}</h3>
              <p>{it.p}</p>
              <ul className="chips">{it.tags.map((t) => <li key={t} className="chip">{t}</li>)}</ul>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
