import Link from "next/link";
import { MapPin, Instagram, Video, Compass, ArrowUpRight, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-dluxo-bronze/20 bg-dluxo-charcoal text-dluxo-sand/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-3">
            <img
              src="/portfolio/logo-dluxo.jpg"
              alt="Logo DLUXO"
              className="w-10 h-10 rounded-lg object-cover border border-dluxo-bronze/40"
            />
            <div className="font-serif text-2xl tracking-[0.22em] text-dluxo-sand font-semibold">
              DLUXO <span className="text-dluxo-bronze text-xs tracking-[0.18em] uppercase">Signature</span>
            </div>
          </div>
          <p className="mt-3 text-sm text-dluxo-stone leading-relaxed">
            Marcenaria arquitetônica sob medida para projetos assinados em Salvador &amp;
            Litoral Norte. Lâminas naturais, laca acetinada, serralheria fina em Metalon,
            blindagem WFP/Naval e ferragens Blum &amp; Häfele.
          </p>
          <div className="mt-4 space-y-1.5 text-xs text-dluxo-bronzeLight">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>Caminho das Árvores (CEP 41820-420) · Salvador — BA</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 shrink-0" />
              <span>WhatsApp Oficial: (71) 99232-9578</span>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-dluxo-bronze mb-4">
            Ecossistema DLUXO
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/insight" className="hover:text-dluxo-bronzeLight flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-dluxo-bronze" />
                DLUXO Insight — Diagnóstico Online
              </Link>
            </li>
            <li>
              <Link href="/showroom-virtual" className="hover:text-dluxo-bronzeLight">
                Showroom Virtual Interativo
              </Link>
            </li>
            <li>
              <Link href="/projetos" className="hover:text-dluxo-bronzeLight">
                Portfólio Assinado (12 Obras Reais)
              </Link>
            </li>
            <li>
              <Link href="/linhas-exclusivas" className="hover:text-dluxo-bronzeLight">
                Linhas Exclusivas Signature
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-dluxo-bronze mb-4">
            Engenharia &amp; Conteúdo
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/catalogo-tecnico" className="hover:text-dluxo-bronzeLight">
                Catálogo Técnico (WFP, Naval &amp; Blum)
              </Link>
            </li>
            <li>
              <Link href="/dicas-e-noticias" className="hover:text-dluxo-bronzeLight">
                Notícias &amp; Guia de Estágio de Obra
              </Link>
            </li>
            <li>
              <Link href="/parceiros" className="hover:text-dluxo-bronzeLight">
                Arquitetos Parceiros &amp; Fornecedores
              </Link>
            </li>
            <li>
              <Link href="/admin" className="text-dluxo-stone hover:text-dluxo-bronze">
                Gestão Interna &amp; Agentes IA (/admin)
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-dluxo-bronze mb-4">
            Canais Diretos
          </h3>
          <p className="text-sm text-dluxo-stone mb-4">
            Atendimento técnico para clientes com projeto e arquitetos especificadores em Salvador.
          </p>
          <div className="space-y-2.5">
            <Link
              href="/agendar-reuniao"
              className="w-full inline-flex items-center justify-between px-4 py-2.5 rounded-lg bg-dluxo-graphite border border-dluxo-bronze/30 text-xs font-semibold text-dluxo-sand hover:border-dluxo-bronze transition"
            >
              <span className="inline-flex items-center gap-2">
                <Video className="w-4 h-4 text-dluxo-bronze" />
                Agendar Reunião Google Meet
              </span>
              <ArrowUpRight className="w-4 h-4 text-dluxo-bronze" />
            </Link>
            <a
              href="https://www.instagram.com/dluxomoveisplanejados/"
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-between px-4 py-2.5 rounded-lg bg-dluxo-graphite border border-white/10 text-xs font-medium text-dluxo-sand hover:border-dluxo-bronze/40 transition"
            >
              <span className="inline-flex items-center gap-2">
                <Instagram className="w-4 h-4 text-dluxo-bronze" />
                @dluxomoveisplanejados
              </span>
              <ArrowUpRight className="w-4 h-4 text-dluxo-stone" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5 py-5 text-center text-xs text-dluxo-stone">
        © DLUXO Marcenaria Arquitetônica · Caminho das Árvores, Salvador — BA · Presença Mostra Casas Conceito &amp; Sublime Horto House.
      </div>
    </footer>
  );
}
