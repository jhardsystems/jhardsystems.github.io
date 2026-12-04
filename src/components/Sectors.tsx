import { useRef, useState, type PointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { sectors, type Sector } from "../data";
import Reveal from "./Reveal";

// Setores: faixa horizontal com scroll e snap; cada imagem flutua e inclina-se para o rato.
export default function Sectors() {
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
            Sistemas para o seu setor. <span className="muted">Lojas online, agendamentos, restaurantes, stands e muito mais.</span>
          </h2>
        </Reveal>
        <div className="sectors__nav">
          <button type="button" className="round-btn" onClick={() => go(-1)} disabled={atStart} aria-label="Setor anterior">
            <svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true"><path d="M11 6H3M6.5 2.5 3 6l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" className="round-btn" onClick={() => go(1)} disabled={atEnd} aria-label="Setor seguinte">
            <svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true"><path d="M1 6h8M5.5 2.5 9 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </div>
      <div className="sectors__track" ref={track} onScroll={onScroll} tabIndex={0} aria-label="Setores, deslize para o lado">
        {sectors.map((s, i) => <SectorCard key={s.id} s={s} i={i} />)}
        <article className="sector sector--more">
          <h3>E muito mais</h3>
          <p>Imobiliárias, ginásios, escolas, clínicas, oficinas. Se o trabalho ainda passa por cadernos e mensagens soltas, há um sistema à medida para ele.</p>
          <a className="btn btn--primary" href="#orcamento">Pedir orçamento</a>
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
      <h3>{s.name}</h3>
      <p>{s.text}</p>
      <ul className="sector__items">
        {s.items.map((it) => <li key={it}>{it}</li>)}
      </ul>
    </article>
  );
}
