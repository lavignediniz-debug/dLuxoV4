"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Sliders, FileText, Instagram, LogOut } from "lucide-react";

const ADMIN_TABS = [
  { href: "/admin", label: "Leads & Exportação CALCME", icon: LayoutDashboard },
  { href: "/admin/calibragem", label: "Preços, Fornecedores & Concorrentes", icon: Sliders },
  { href: "/admin/conteudo", label: "Gestão do Site (Portfólio & Dicas)", icon: FileText },
  { href: "/admin/instagram", label: "Editorial & Agentes Instagram", icon: Instagram },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="border-b border-white/10 bg-dluxo-charcoal/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-[0.24em] text-dluxo-bronze font-bold">
            Retaguarda Exclusiva · Editorial DLUXO Signature
          </span>
          <h1 className="font-serif text-2xl text-dluxo-sand">
            Central Administrativa &amp; Inteligência Comercial
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {ADMIN_TABS.map((t) => {
            const Icon = t.icon;
            const active = pathname === t.href;
            return (
              <Link
                key={t.href}
                href={t.href}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition border ${
                  active
                    ? "bg-dluxo-bronze text-dluxo-obsidian border-dluxo-bronze"
                    : "bg-dluxo-obsidian/80 text-dluxo-sand/80 border-white/10 hover:border-dluxo-bronze/40"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition border bg-dluxo-obsidian/80 text-dluxo-stone border-white/10 hover:border-dluxo-bronze/40 hover:text-dluxo-bronze"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sair
          </button>
        </div>
      </div>
    </div>
  );
}
