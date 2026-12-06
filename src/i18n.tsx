import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { copies, type Copy, type Lang } from "./copy";

// Idioma do site: ?lang=en ou ?lang=pt no endereço, depois a escolha guardada, depois a língua do navegador.
function initialLang(): Lang {
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "en" || q === "pt") return q;
  try {
    const saved = localStorage.getItem("jhard-lang");
    if (saved === "en" || saved === "pt") return saved;
  } catch { /* armazenamento bloqueado: segue para a língua do navegador */ }
  return (navigator.language || "pt").toLowerCase().startsWith("pt") ? "pt" : "en";
}

const Ctx = createContext<{ lang: Lang; c: Copy; toggle: () => void }>({ lang: "pt", c: copies.pt, toggle: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const c = copies[lang];
  useEffect(() => {
    document.documentElement.lang = c.meta.lang;
    document.title = c.meta.title;
    try { localStorage.setItem("jhard-lang", lang); } catch { /* sem armazenamento: só não fica guardado */ }
    // mantém o ?lang= do endereço igual à língua escolhida, para um link copiado abrir na mesma língua
    const url = new URL(location.href);
    if (url.searchParams.has("lang") && url.searchParams.get("lang") !== lang) {
      url.searchParams.set("lang", lang);
      history.replaceState(null, "", url);
    }
  }, [lang, c]);
  return <Ctx.Provider value={{ lang, c, toggle: () => setLang(lang === "pt" ? "en" : "pt") }}>{children}</Ctx.Provider>;
}

export const useCopy = () => useContext(Ctx);

// Botão PT | EN: mostra a língua ativa e troca para a outra.
export function LangToggle({ className = "" }: { className?: string }) {
  const { lang, c, toggle } = useCopy();
  return (
    <button type="button" className={`lang ${className}`} onClick={toggle} aria-label={c.nav.langLabel} lang={lang === "pt" ? "en" : "pt"}>
      <span className={lang === "pt" ? "is-on" : ""} aria-hidden="true">PT</span>
      <span className={lang === "en" ? "is-on" : ""} aria-hidden="true">EN</span>
    </button>
  );
}
