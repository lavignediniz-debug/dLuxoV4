import Link from "next/link";
import { Logo } from "./Logo";

const LINKS = [
  { href: "/#orcamento", label: "Orçamento" },
  { href: "/#feito", label: "Como é feito" },
  { href: "/projetos", label: "Obras" },
  { href: "/#contato", label: "Contato" },
];

export function NovoHeader() {
  return (
    <header className="flex h-[84px] items-center justify-between gap-6 bg-[#a9a7a9] px-[var(--margem)]">
      <Link href="/" aria-label="dLuxo, início">
        <Logo traco={13} className="w-[158px] md:w-[clamp(158px,13vw,190px)]" />
      </Link>
      <nav aria-label="Principal" className="hidden gap-[clamp(16px,2.4vw,38px)] md:flex">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="border-b border-transparent py-2.5 hover:border-current">
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
