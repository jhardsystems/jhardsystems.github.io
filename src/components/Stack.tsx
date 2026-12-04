import { useState } from "react";
import { tech } from "../data";

// Faixa contínua com as tecnologias com que a JHARD Systems trabalha (lista em data.ts).
// Pausa com o rato por cima ou com o botão (teclado e toque).

export default function Stack() {
  const [paused, setPaused] = useState(false);
  const row = [...tech, ...tech];
  return (
    <section className={`stack${paused ? " is-paused" : ""}`} aria-label="Tecnologias com que trabalhamos">
      <ul className="sr-only">{tech.map((t) => <li key={t}>{t}</li>)}</ul>
      <div className="stack__track" aria-hidden="true">
        {row.map((t, i) => (
          <span key={i} className="stack__item">{t}<i className="stack__sep" /></span>
        ))}
      </div>
      <button type="button" className="stack__pause" aria-pressed={paused} onClick={() => setPaused(!paused)}>
        {paused ? "Retomar" : "Pausar"}
      </button>
    </section>
  );
}
