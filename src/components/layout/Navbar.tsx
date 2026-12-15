"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Compass, Video, Menu, X, ShieldCheck } from "lucide-react";

const NAV_LINKS = [
  { href: "/showroom-virtual", label: "Showroom Virtual" },
  { href: "/projetos", label: "Projetos" },
  { href: "/linhas-exclusivas", label: "Linhas Exclusivas" },
  { href: "/catalogo-tecnico", label: "Catálogo & WFP" },
  { href: "/dicas-e-noticias", label: "Dicas DLUXO" },
  { href: "/parceiros", label: "Parceiros & Insta" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-dluxo-bronze/20 bg-dluxo-obsidian/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-lg border border-dluxo-bronze/50 bg-dluxo-charcoal flex items-center justify-center text-dluxo-bronze font-serif text-xl font-bold tracking-wider group-hover:border-dluxo-bronzeLight transition">
            D
          </div>
          <div>
            <span className="font-serif text-2xl tracking-[0.22em] text-dluxo-sand font-semibold block leading-none">
              DLUXO
            </span>
            <span className="text-[10px] uppercase tracking-[0.26em] text-dluxo-bronze block mt-1">
              Arquitetura Moveleira · Signature
            </span>
          </div>
        </Link>

        <nav className="hidden xl:flex items-center gap-6 text-sm text-dluxo-sand/80">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`transition hover:text-dluxo-bronzeLight ${
                  active ? "text-dluxo-bronze font-semibold" : ""
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/agendar-reuniao"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-dluxo-bronze/30 text-xs font-medium text-dluxo-sand hover:border-dluxo-bronze hover:bg-dluxo-charcoal transition"
          >
            <Video className="w-3.5 h-3.5 text-dluxo-bronze" />
            Google Meet
          </Link>
          <Link
            href="/insight"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider hover:bg-dluxo-bronzeLight transition shadow-lg shadow-dluxo-bronze/15"
          >
            <Compass className="w-4 h-4" />
            DLUXO Insight (Orçar Projeto)
          </Link>
          <Link
            href="/admin"
            title="Painel Administrativo DLUXO"
            className="p-2 rounded-lg border border-white/10 text-dluxo-stone hover:text-dluxo-bronze hover:border-dluxo-bronze/40 transition"
          >
            <ShieldCheck className="w-4 h-4" />
          </Link>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="xl:hidden p-2 rounded-lg border border-white/15 text-dluxo-sand"
          aria-label="Abrir menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="xl:hidden border-t border-white/10 bg-dluxo-charcoal px-4 py-5 space-y-3">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block py-2 text-sm text-dluxo-sand/90 hover:text-dluxo-bronze"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
            <Link
              href="/agendar-reuniao"
              onClick={() => setOpen(false)}
              className="w-full text-center py-2.5 rounded-lg border border-dluxo-bronze/40 text-xs font-semibold text-dluxo-sand"
            >
              Agendar Reunião Online (Google Meet)
            </Link>
            <Link
              href="/insight"
              onClick={() => setOpen(false)}
              className="w-full text-center py-3 rounded-lg bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider"
            >
              Analisar Meu Projeto — DLUXO Insight
            </Link>
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="w-full text-center py-2 text-xs text-dluxo-stone hover:text-dluxo-bronze"
            >
              Acesso Administrativo (/admin)
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
