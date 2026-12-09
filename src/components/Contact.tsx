import { waLink } from "../data";
import { useCopy } from "../i18n";
import { SplitText } from "./Anim";
import Magnetic from "./Magnetic";
import { Arrow } from "./Hero";

// Pedir orçamento: um só botão que abre a conversa no WhatsApp com a mensagem já escrita.
export default function Contact() {
  const { c } = useCopy();
  const t = c.contact;
  return (
    <section className="section" id="orcamento" aria-labelledby="orcamento-h">
      <div className="wrap split split--contact">
        <div>
          <h2 id="orcamento-h">
            <SplitText text={t.h} /> <span className="muted">{t.muted}</span>
          </h2>
          <p className="body">{t.body}</p>
          <div className="quote-cta">
            <Magnetic strength={0.3}>
              <a className="btn btn--primary btn--xl" href={waLink(t.waHello)} target="_blank" rel="noopener">
                {t.send} <Arrow />
              </a>
            </Magnetic>
          </div>
        </div>
        <div className="faq">
          {t.faqs.map((q) => (
            <div key={q.q} className="faq__item">
              <h3>{q.q}</h3>
              <p>{q.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
