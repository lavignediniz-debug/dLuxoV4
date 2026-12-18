import Link from "next/link";
import { linkWhatsApp } from "./contato";

const LINKS = [
  { href: "/novo#projetos", label: "Projetos" },
  { href: "/novo#processo", label: "Processo" },
  { href: "/novo#sobre", label: "Sobre" },
  { href: "/novo#contato", label: "Contato" },
];

export function NovoHeader() {
  return (
    <header className="sticky top-0 z-40 bg-[#F5F1EA]/90 backdrop-blur border-b border-[#1E1E1C]/10">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/novo" className="text-2xl tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
          dLuxo
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-[#1E1E1C]/70 md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="transition hover:text-[#1E1E1C]">
              {l.label}
            </a>
          ))}
        </nav>
        <a
          href={linkWhatsApp()}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-[#1E1E1C] px-4 py-2 text-sm transition hover:bg-[#1E1E1C] hover:text-[#F5F1EA]"
        >
          WhatsApp
        </a>
      </div>
    </header>
  );
}
