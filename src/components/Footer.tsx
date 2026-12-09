import { motion } from "motion/react";
import Logo from "./Logo";
import Magnetic from "./Magnetic";
import { Arrow } from "./Hero";
import { SplitText } from "./Anim";
import { waLink } from "../data";
import { useCopy } from "../i18n";

export default function Footer() {
  const { c } = useCopy();
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__cta">
          <h2><SplitText text={c.footer.h} by="word" /></h2>
          <p>{c.footer.p}</p>
          <Magnetic strength={0.3}>
            <motion.a className="btn btn--primary btn--xl" href={waLink(c.contact.waHello)} target="_blank" rel="noopener" whileTap={{ scale: 0.98 }}>
              {c.nav.cta} <Arrow />
            </motion.a>
          </Magnetic>
        </div>
        <div className="footer__links">
          <div>
            <Logo />
            <p className="footer__lede">{c.footer.lede}</p>
          </div>
          <nav aria-label={c.footer.nav} className="footer__nav">
            <a href="#servicos">{c.nav.links.servicos}</a>
            <a href="#setores">{c.nav.links.setores}</a>
            <a href="#projetos">{c.nav.links.projetos}</a>
            <a href="#caos">{c.nav.links.caos}</a>
            <a href="#processo">{c.nav.links.processo}</a>
            <a href="#orcamento">{c.footer.quote}</a>
          </nav>
        </div>
        <p className="footer__word" aria-hidden="true"><SplitText text="JHARD Systems" /></p>
        <div className="footer__legal">
          <span>© {new Date().getFullYear()} JHARD Systems</span>
          <a href="privacidade.html">{c.footer.privacy}</a>
          <span>{c.footer.credits}</span>
        </div>
      </div>
    </footer>
  );
}
