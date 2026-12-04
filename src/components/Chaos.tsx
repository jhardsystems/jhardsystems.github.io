import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Inbox, Slots, Summary } from "./Examples";

gsap.registerPlugin(ScrollTrigger);

// Fragmentos genéricos do dia a dia de uma empresa de serviços (sem nomes nem números reais).
type Frag = { kind: "postit" | "call" | "wa" | "file" | "mail" | "note"; text: string; sub?: string; x: number; y: number; r: number };
const frags: Frag[] = [
  { kind: "postit", text: "Ligar de volta", sub: "orçamento da cozinha", x: 8, y: 14, r: -7 },
  { kind: "call", text: "Chamada perdida", sub: "agora mesmo", x: 70, y: 9, r: 4 },
  { kind: "wa", text: "Olá! Tem vaga amanhã de manhã?", x: 27, y: 62, r: -3 },
  { kind: "file", text: "orcamento_final_v3.xlsx", x: 60, y: 70, r: 6 },
  { kind: "mail", text: "RE: RE: Pedido de orçamento", sub: "Sem resposta", x: 77, y: 40, r: -5 },
  { kind: "postit", text: "Quinta 10h??", sub: "confirmar", x: 42, y: 8, r: 9 },
  { kind: "note", text: "Marcações da semana", sub: "ver caderno", x: 4, y: 44, r: 5 },
  { kind: "wa", text: "Já viram o meu pedido?", x: 82, y: 76, r: 3 },
  { kind: "file", text: "clientes (cópia).xlsx", x: 14, y: 80, r: -8 },
  { kind: "mail", text: "Onde está o orçamento?", x: 48, y: 36, r: -2 },
];

const ico = {
  call: <path d="M5 4h3l1.5 4-2 1.2a9 9 0 0 0 4.3 4.3L13 11.5l4 1.5v3a2 2 0 0 1-2 2A13 13 0 0 1 3 6a2 2 0 0 1 2-2ZM14 3l4 4M18 3l-4 4" />,
  file: <path d="M6 3h7l4 4v14H6zM13 3v4h4M9 12l4 5M13 12l-4 5" />,
  mail: <path d="M3 6h18v12H3zM3 7l9 6 9-6" />,
};
function Icon({ k }: { k: keyof typeof ico }) {
  return (
    <svg className={`frag__icon frag__icon--${k}`} viewBox="0 0 22 22" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {ico[k]}
    </svg>
  );
}

function Fragment({ f }: { f: Frag }) {
  return (
    <div className={`frag frag--${f.kind}`} style={{ left: `${f.x}%`, top: `${f.y}%`, rotate: `${f.r}deg` }}>
      {(f.kind === "call" || f.kind === "file" || f.kind === "mail") && <Icon k={f.kind} />}
      {f.kind === "wa" && <span className="frag__dot" aria-hidden="true" />}
      <span className="frag__text">
        {f.text}
        {f.sub && <small>{f.sub}</small>}
      </span>
    </div>
  );
}

function Dashboard({ live }: { live: boolean }) {
  return (
    <div className="dash">
      <div className="window__bar" aria-hidden="true"><i /><i /><i /><span>o seu sistema</span></div>
      <div className="dash__grid">
        <div className="dash__panel">
          <h3>Pedidos num só sítio</h3>
          <Inbox live={live} />
        </div>
        <div className="dash__panel">
          <h3>Só horas livres</h3>
          <Slots live={live} />
        </div>
        <div className="dash__panel">
          <h3>Tudo à frente</h3>
          <Summary live={live} />
        </div>
      </div>
    </div>
  );
}

export default function Chaos() {
  const root = useRef<HTMLElement>(null);
  const [assembled, setAssembled] = useState(false);
  const assembledRef = useRef(false);
  const staticRef = useRef<HTMLDivElement>(null);
  const staticInView = useInView(staticRef, { margin: "-15% 0px -15% 0px" });
  const reduce = useReducedMotion();
  // Só no computador e sem "reduzir movimento": a secção fica presa e o scroll arruma os fragmentos.
  const query = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
  const [pinned, setPinned] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setPinned(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useLayoutEffect(() => {
    if (!pinned) return;
    const ctx = gsap.context(() => {
      {
        const fr = gsap.utils.toArray<HTMLElement>(".chaos__stage .frag");
        const dash = root.current!.querySelector<HTMLElement>(".chaos__stage .dash")!;
        const stage = root.current!.querySelector<HTMLElement>(".chaos__stage")!;
        gsap.set(dash, { autoAlpha: 0, scale: 0.92, y: 40 });
        const tl = gsap.timeline({
          defaults: { ease: "power3.inOut" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=220%",
            scrub: 0.8,
            invalidateOnRefresh: true,
            pin: ".chaos__pin",
            anticipatePin: 1,
            // só muda o estado quando o valor muda; fora da secção os widgets param
            onUpdate: (st) => {
              const v = st.isActive && st.progress > 0.82;
              if (v !== assembledRef.current) { assembledRef.current = v; setAssembled(v); }
            },
            onLeave: () => { assembledRef.current = false; setAssembled(false); },
          },
        });
        // 1) os fragmentos agitam-se um pouco (o caos)
        tl.to(fr, { x: () => gsap.utils.random(-30, 30), y: () => gsap.utils.random(-24, 24), rotate: () => gsap.utils.random(-14, 14), duration: 0.4, stagger: 0.02 }, 0);
        // 2) são puxados para o centro e encolhem, como se entrassem no sistema
        tl.to(
          fr,
          {
            x: (_i, el: HTMLElement) => {
              const s = stage.getBoundingClientRect();
              const r = el.getBoundingClientRect();
              return `+=${s.left + s.width / 2 - (r.left + r.width / 2)}`;
            },
            y: (_i, el: HTMLElement) => {
              const s = stage.getBoundingClientRect();
              const r = el.getBoundingClientRect();
              return `+=${s.top + s.height / 2 - (r.top + r.height / 2)}`;
            },
            rotate: 0,
            scale: 0.2,
            autoAlpha: 0,
            duration: 1,
            stagger: 0.04,
          },
          0.45,
        );
        tl.to(".chaos__title--a", { autoAlpha: 0, y: -30, duration: 0.4 }, 0.6);
        tl.fromTo(".chaos__title--b", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 0.9);
        // 3) aparece o sistema arrumado
        tl.to(dash, { autoAlpha: 1, scale: 1, y: 0, duration: 0.8, ease: "power3.out" }, 1.15);
        tl.from(".chaos__stage .dash__panel", { y: 30, autoAlpha: 0, stagger: 0.12, duration: 0.5, ease: "power3.out" }, 1.35);
        tl.to({}, { duration: 0.4 }); // pausa no fim antes de soltar
      }
    }, root);
    return () => ctx.revert();
  }, [pinned]);

  return (
    <section ref={root} className="chaos" id="caos" aria-labelledby="caos-h">
      <div className="chaos__pin">
        <div className="wrap chaos__head">
          <h2 id="caos-h" className="chaos__title chaos__title--a">
            Hoje: pedidos em todo o lado. <span className="muted">Telefone, WhatsApp, cadernos e folhas de Excel.</span>
          </h2>
          {pinned && (
            <p className="chaos__title chaos__title--b h2" aria-hidden={!assembled}>
              Com um sistema: tudo num só sítio. <span className="muted">Feito à medida da forma como já trabalha.</span>
            </p>
          )}
        </div>

        {pinned ? (
          <div className="wrap chaos__stage">
            {frags.map((f) => <Fragment key={f.text} f={f} />)}
            <Dashboard live={assembled} />
          </div>
        ) : (
          // telemóvel, tablet e "reduzir movimento": antes e depois, sem prender o scroll
          <div className="wrap chaos__static">
            <div className="chaos__before" aria-label="Exemplos de pedidos espalhados">
              {frags.slice(0, 6).map((f, i) => (
                <motion.div key={f.text} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                  <Fragment f={{ ...f, x: 0, y: 0 }} />
                </motion.div>
              ))}
            </div>
            <p className="chaos__after-title h2">
              Com um sistema: tudo num só sítio. <span className="muted">Feito à medida da forma como já trabalha.</span>
            </p>
            <div ref={staticRef}><Dashboard live={staticInView && !reduce} /></div>
          </div>
        )}
      </div>
    </section>
  );
}
