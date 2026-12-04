import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { contact, faqs, waLink } from "../data";
import Reveal from "./Reveal";
import { Arrow } from "./Hero";

type Fields = { nome: string; email: string; empresa: string; pedido: string };
type Errors = Partial<Record<keyof Fields, string>>;
type Status = "idle" | "sending" | "sent" | "error";

const empty: Fields = { nome: "", email: "", empresa: "", pedido: "" };

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.nome.trim().length < 2) e.nome = "Escreva o seu nome.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Escreva um email com @, como nome@empresa.pt.";
  if (f.pedido.trim().length < 10) e.pedido = "Descreva em poucas linhas o que quer resolver.";
  return e;
}

function message(f: Fields) {
  return [
    "Olá! Gostaria de pedir um orçamento à JHARD Systems.",
    "",
    `Nome: ${f.nome.trim() || "…"}`,
    `Email: ${f.email.trim() || "…"}`,
    `Empresa: ${f.empresa.trim() || "Não indicada"}`,
    "",
    `O que preciso: ${f.pedido.trim() || "…"}`,
  ].join("\n");
}

export default function Contact() {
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
    const e = validate(f);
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
    window.open(waLink(message(f)), "_blank", "noopener");
  };

  const field = (k: keyof Fields, label: string, props: Record<string, unknown> = {}, area = false) => (
    <div className={`field${area ? " field--full" : ""}`}>
      <label htmlFor={`f-${k}`}>{label}</label>
      {area ? (
        <textarea id={`f-${k}`} name={k} value={f[k]} onChange={set(k)} rows={5} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `f-${k}-err` : undefined} {...props} />
      ) : (
        <input id={`f-${k}`} name={k} value={f[k]} onChange={set(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `f-${k}-err` : undefined} {...props} />
      )}
      <AnimatePresence>
        {errors[k] && (
          <motion.p id={`f-${k}-err`} className="field__error" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {errors[k]}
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
              Pedir orçamento. <span className="muted">Descreva o que precisa em poucas linhas.</span>
            </h2>
          </Reveal>
          <p className="body">
            Envie pelo formulário ou abra a mesma mensagem no WhatsApp. A resposta chega ao email que indicar.
          </p>
          <p>
            <a className="link" href={waLink("Olá, gostaria de pedir um orçamento à JHARD Systems.")} target="_blank" rel="noopener">
              WhatsApp {contact.whatsappLabel} <Arrow />
            </a>
          </p>
          <div className="faq">
            {faqs.map((q) => (
              <div key={q.q} className="faq__item">
                <h3>{q.q}</h3>
                <p>{q.a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="form-card">
          <form className="form" onSubmit={onSubmit} noValidate>
            {field("nome", "Nome", { autoComplete: "name", required: true })}
            {field("email", "Email", { type: "email", autoComplete: "email", inputMode: "email", required: true })}
            {field("empresa", "Empresa (opcional)", { autoComplete: "organization" })}
            {field("pedido", "O que precisa", { required: true, placeholder: "Ex.: recebemos marcações por telefone e queremos que os clientes marquem online." }, true)}
            <div className="hp" aria-hidden="true">
              <label htmlFor="f-website">Não preencher</label>
              <input id="f-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
            <div className="btn-row field--full">
              <button className="btn btn--primary" type="submit" disabled={status === "sending"}>
                {status === "sending" ? "A enviar…" : "Pedir orçamento"} <Arrow />
              </button>
              <button className="btn btn--ghost" type="button" onClick={openWhatsApp}>Enviar pelo WhatsApp</button>
            </div>
            <p className="form__status field--full" role="status">
              {status === "sent" && "O seu pedido de orçamento foi enviado. A resposta segue para o email indicado."}
              {status === "error" && "Não foi possível enviar agora. O texto continua no formulário: tente de novo ou use o WhatsApp."}
            </p>
            <p className="small muted field--full">
              Os dados servem apenas para responder ao pedido. <a className="link" href="privacidade.html">Privacidade</a>
            </p>
          </form>
          {/* pré-visualização ao vivo da mensagem, como no projeto Oliver Painting */}
          <div className="preview" aria-hidden="true">
            <div className="preview__head"><span className="mark-dot">JH</span>Pré-visualização da mensagem</div>
            <pre className="preview__bubble">{message(f)}</pre>
          </div>
        </div>
      </div>
    </section>
  );
}
