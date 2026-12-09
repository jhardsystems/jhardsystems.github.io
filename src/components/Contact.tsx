import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { contact, waLink } from "../data";
import Reveal from "./Reveal";
import { Arrow } from "./Hero";
import { useCopy } from "../i18n";
import { SplitText } from "./Anim";
import type { Copy } from "../copy";

type Fields = { nome: string; email: string; empresa: string; pedido: string };
type Errors = Partial<Record<keyof Fields, string>>;
type Status = "idle" | "sending" | "sent" | "error";

const empty: Fields = { nome: "", email: "", empresa: "", pedido: "" };

function validate(f: Fields, t: Copy["contact"]["errors"]): Errors {
  const e: Errors = {};
  if (f.nome.trim().length < 2) e.nome = t.nome;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = t.email;
  if (f.pedido.trim().length < 10) e.pedido = t.pedido;
  return e;
}

function message(f: Fields, m: Copy["contact"]["msg"]) {
  return [
    m.hello,
    "",
    `${m.name}: ${f.nome.trim() || "…"}`,
    `${m.email}: ${f.email.trim() || "…"}`,
    `${m.company}: ${f.empresa.trim() || m.none}`,
    "",
    `${m.need}: ${f.pedido.trim() || "…"}`,
  ].join("\n");
}

export default function Contact() {
  const { c } = useCopy();
  const t = c.contact;
  const [f, setF] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [website, setWebsite] = useState(""); // campo-armadilha para robôs (invisível)

  const set = (k: keyof Fields) => (e: { target: { value: string } }) => {
    setF({ ...f, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
    if (status !== "idle" && status !== "sending") setStatus("idle");
  };

  const check = () => {
    const e = validate(f, t.errors);
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) document.getElementById(`f-${first}`)?.focus();
    return !first;
  };

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (!check()) return;
    setStatus("sending");
    try {
      const res = await fetch("enviar.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.erro || "falha");
      setStatus("sent");
      setF(empty);
    } catch {
      setStatus("error"); // o que foi escrito fica no formulário
    }
  }

  const openWhatsApp = () => {
    if (!check()) return;
    window.open(waLink(message(f, t.msg)), "_blank", "noopener");
  };

  const field = (k: keyof Fields, props: Record<string, unknown> = {}, area = false) => (
    <div className={`field${area ? " field--full" : ""}`}>
      <label htmlFor={`f-${k}`}>{t.labels[k]}</label>
      {area ? (
        <textarea id={`f-${k}`} name={k} value={f[k]} onChange={set(k)} rows={5} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `f-${k}-err` : undefined} {...props} />
      ) : (
        <input id={`f-${k}`} name={k} value={f[k]} onChange={set(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `f-${k}-err` : undefined} {...props} />
      )}
      <AnimatePresence>
        {errors[k] && (
          <motion.p id={`f-${k}-err`} className="field__error" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {t.errors[k as "nome" | "email" | "pedido"]}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <section className="section" id="orcamento" aria-labelledby="orcamento-h">
      <div className="wrap split split--contact">
        <div>
          <Reveal>
            <h2 id="orcamento-h">
              <SplitText text={t.h} /> <span className="muted">{t.muted}</span>
            </h2>
          </Reveal>
          <p className="body">{t.body}</p>
          <p>
            <a className="link" href={waLink(t.waHello)} target="_blank" rel="noopener">
              WhatsApp {contact.whatsappLabel} <Arrow />
            </a>
          </p>
          <div className="faq">
            {t.faqs.map((q) => (
              <div key={q.q} className="faq__item">
                <h3>{q.q}</h3>
                <p>{q.a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="form-card">
          <form className="form" onSubmit={onSubmit} noValidate>
            {field("nome", { autoComplete: "name", required: true })}
            {field("email", { type: "email", autoComplete: "email", inputMode: "email", required: true })}
            {field("empresa", { autoComplete: "organization" })}
            {field("pedido", { required: true, placeholder: t.placeholder }, true)}
            <div className="hp" aria-hidden="true">
              <label htmlFor="f-website">{t.honeypot}</label>
              <input id="f-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
            <div className="btn-row field--full">
              <button className="btn btn--primary" type="submit" disabled={status === "sending"}>
                {status === "sending" ? t.sending : t.send} <Arrow />
              </button>
              <button className="btn btn--ghost" type="button" onClick={openWhatsApp}>{t.whatsapp}</button>
            </div>
            <p className="form__status field--full" role="status">
              {status === "sent" && t.sent}
              {status === "error" && t.failed}
            </p>
            <p className="small muted field--full">
              {t.privacy} <a className="link" href="privacidade.html">{t.privacyLink}</a>
            </p>
          </form>
          {/* pré-visualização ao vivo da mensagem, como no projeto Oliver Painting */}
          <div className="preview" aria-hidden="true">
            <div className="preview__head"><span className="mark-dot">JH</span>{t.preview}</div>
            <pre className="preview__bubble">{message(f, t.msg)}</pre>
          </div>
        </div>
      </div>
    </section>
  );
}
