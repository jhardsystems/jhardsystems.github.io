import { motion } from "motion/react";
import Logo from "./Logo";
import Magnetic from "./Magnetic";
import { Arrow } from "./Hero";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__cta">
          <h2>Uma proposta escrita para o seu processo</h2>
          <p>Conte como o trabalho é feito hoje; a proposta diz o que será feito e o preço.</p>
          <Magnetic strength={0.3}>
            <motion.a className="btn btn--primary btn--xl" href="#orcamento" whileTap={{ scale: 0.98 }}>
              Pedir orçamento <Arrow />
            </motion.a>
          </Magnetic>
        </div>
        <div className="footer__links">
          <div>
            <Logo />
            <p className="footer__lede">Sistemas e software à medida para empresas.</p>
          </div>
          <nav aria-label="Rodapé" className="footer__nav">
            <a href="#servicos">Serviços</a>
            <a href="#setores">Setores</a>
            <a href="#projetos">Projetos</a>
            <a href="#caos">Como funciona</a>
            <a href="#processo">Processo</a>
            <a href="#orcamento">Orçamento</a>
          </nav>
        </div>
        <p className="footer__word" aria-hidden="true">JHARD Systems</p>
        <div className="footer__legal">
          <span>© {new Date().getFullYear()} JHARD Systems</span>
          <a href="privacidade.html">Privacidade</a>
          <span>Capturas de projetos da JHARD Systems; fotografias nelas via Unsplash</span>
        </div>
      </div>
    </footer>
  );
}
