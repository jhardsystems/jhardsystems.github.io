import { useRef, useState, type PointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { sectors, type Sector } from "../data";
import Reveal from "./Reveal";
import { SplitText } from "./Anim";
import { useCopy } from "../i18n";
import { waLink } from "../data";
import { ClipReveal } from "./Anim";

// Setores: faixa horizontal com scroll e snap; cada imagem flutua e inclina-se para o rato.
export default function Sectors() {
  const { c } = useCopy();
  const track = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const onScroll = () => {
    const t = track.current!;
    setAtStart(t.scrollLeft < 8);
    setAtEnd(t.scrollLeft + t.clientWidth > t.scrollWidth - 8);
  };
  const go = (dir: 1 | -1) => {
    const t = track.current!;
    const card = t.querySelector<HTMLElement>(".sector");
    t.scrollBy({ left: dir * ((card?.offsetWidth ?? 400) + 20), behavior: "smooth" });
  };

  return (
    <section className="section sectors" id="setores" aria-labelledby="setores-h">
      <div className="wrap section-head--row">
        <Reveal>
          <h2 id="setores-h">
            <SplitText text={c.sectors.h} /> <span className="muted">{c.sectors.muted}</span>
          </h2>
        </Reveal>
        <div className="sectors__nav">
          <button type="button" className="round-btn" onClick={() => go(-1)} disabled={atStart} aria-label={c.sectors.prev}>
            <svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true"><path d="M11 6H3M6.5 2.5 3 6l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" className="round-btn" onClick={() => go(1)} disabled={atEnd} aria-label={c.sectors.next}>
            <svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true"><path d="M1 6h8M5.5 2.5 9 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </div>
      <div className="sectors__track" ref={track} onScroll={onScroll} tabIndex={0} aria-label={c.sectors.track}>
        {sectors.map((s, i) => <SectorCard key={s.id} s={{ ...s, ...c.sectors.items[i] }} i={i} />)}
        <article className="sector sector--more">
          <h3>{c.sectors.moreH}</h3>
          <p>{c.sectors.moreText}</p>
          <a className="btn btn--primary" href={waLink(c.contact.waHello)} target="_blank" rel="noopener">{c.nav.cta}</a>
        </article>
      </div>
    </section>
  );
}

function SectorCard({ s, i }: { s: Sector; i: number }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 150, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 150, damping: 20 });
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  return (
    <article className="sector">
      <ClipReveal delay={Math.min(i, 3) * 0.08}>
      <div className="sector__media" onPointerMove={move} onPointerLeave={() => { mx.set(0); my.set(0); }}>
        <motion.img
          src={s.img}
          alt=""
          loading="lazy"
          width={1536}
          height={1024}
          className="sector__img"
          style={{ rotateX: rx, rotateY: ry, animationDelay: `${-i * 1.3}s` }}
        />
      </div>
      </ClipReveal>
      <h3>{s.name}</h3>
      <p>{s.text}</p>
      <ul className="sector__items">
        {s.items.map((it) => <li key={it}>{it}</li>)}
      </ul>
    </article>
  );
}
