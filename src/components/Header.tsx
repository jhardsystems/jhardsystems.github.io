import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Logo from "./Logo";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

gsap.registerPlugin(ScrambleTextPlugin);
// ao passar o rato, a palavra do menu baralha-se e volta a formar-se (só decoração: o nome real está no aria-label)
const scramble = (e: { currentTarget: HTMLElement }) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget.querySelector<HTMLElement>(".scramble");
  if (!el) return;
  gsap.to(el, { duration: 0.6, scrambleText: { text: el.dataset.text || "", chars: "JHARD01", speed: 0.6 }, overwrite: true });
};
import { resumeScroll, stopScroll } from "../smooth";
import { waLink } from "../data";
import { LangToggle, useCopy } from "../i18n";

const ids = ["servicos", "ia", "setores", "projetos", "processo"] as const;

export default function Header() {
  const { c } = useCopy();
  const links = ids.map((id) => ({ id, label: c.nav.links[id] }));
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // marca no menu a secção que está no ecrã
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    stopScroll();
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; resumeScroll(); };
  }, [open]);

  return (
    <header className={`header${scrolled ? " is-scrolled" : ""}`}>
      <div className="wrap header__bar">
        <a className="skip-link" href="#top">{c.nav.skip}</a>
        <Logo />
        <nav className="header__nav" aria-label={c.nav.main}>
          {links.map((l) => (
            <a key={l.id} href={`#${l.id}`} className="header__link" aria-label={l.label} aria-current={active === l.id ? "true" : undefined} onMouseEnter={scramble}>
              <span key={l.label} className="scramble" data-text={l.label} aria-hidden="true">{l.label}</span>
              {active === l.id && <motion.span layoutId="nav-bar" className="header__bar-line" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
            </a>
          ))}
        </nav>
        <LangToggle className="header__lang" />
        <a className="btn btn--primary header__cta" href={waLink(c.contact.waHello)} target="_blank" rel="noopener">{c.nav.cta}</a>
        <button className="header__toggle" type="button" aria-expanded={open} aria-controls="menu-movel" aria-label={open ? c.nav.close : c.nav.open} onClick={() => setOpen(!open)}>
          <span className={`burger${open ? " is-open" : ""}`} aria-hidden="true"><i /><i /></span>
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu-movel"
            className="sheet"
            aria-label={c.nav.menu}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
          >
            {links.map((l, i) => (
              <motion.a key={l.id} href={`#${l.id}`} className="sheet__link" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                {l.label}
              </motion.a>
            ))}
            <a className="btn btn--primary btn--block" href={waLink(c.contact.waHello)} target="_blank" rel="noopener">{c.nav.cta}</a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
