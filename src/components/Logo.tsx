import { useCopy } from "../i18n";

// A marca JHARD: J e H em traço branco sobre cobalto (a mesma da proposta JH-2026-001).
export function Mark({ size = 32 }: { size?: number }) {
  return (
    <span className="mark" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 48 48" width={size * 0.7} height={size * 0.7}>
        <path d="M17 10v19a7 7 0 0 1-7 7" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" />
        <path d="M26 10v26M38 10v26M26 23h12" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export default function Logo() {
  const { c } = useCopy();
  return (
    <a className="logo" href="#top" aria-label={c.nav.home}>
      <Mark />
      <span>JHARD Systems</span>
    </a>
  );
}
