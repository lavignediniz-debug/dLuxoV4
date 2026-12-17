import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Instagram, Handshake, Compass, Video, Award } from "lucide-react";
import { readJson } from "@/lib/json-field";

export const dynamic = "force-dynamic";

const BRANDS = [
  { name: "Flora MDF, Duratex, Arauco & Guararapes", role: "Painéis Sincronizados, Cristallo & Ultra Hidrófugo" },
  { name: "Tecnologia WFP & Naval Resinado", role: "Substratos 100% Impermeáveis & Fenólicos Navais" },
  { name: "Blum & Hettich", role: "Cinemática Austríaca/Alemã para Gavetões e Articuladores" },
  { name: "Häfele & FGVTN", role: "Dobradiças Inox 304, Ocultas 3D & Iluminação Linear" },
  { name: "Rometal & Jomer", role: "Sistemas Deslizantes Ocultos, Coplanares & Aramados Inox" },
  { name: "Laca PU, Lâmina Natural & Metalon", role: "Acabamentos Autorais e Serralheria Fina Integrada" },
];

const ARCHITECT_OFFICES = [
  { name: "Rogério Menezes", handle: "@rogeriomenezes", specialty: "Interiores de Luxo & Lâminas Naturais" },
  { name: "Laís Galvão Arquitetura", handle: "@laisgalvaoarq", specialty: "Residencial Alto Padrão & Espaços Gourmet" },
  { name: "Fabiana Lessa", handle: "@fabianelessa1", specialty: "Arquitetura Residencial & Marcenaria Autoral" },
  { name: "VR Arquitetura e Interiores", handle: "@vr_arqinteriores", specialty: "Espaços Gourmet & Integração" },
  { name: "Arktetos", handle: "@arktetos", specialty: "Corporativo Executivo & Estruturas em Metalon" },
  { name: "Caio Menezes Arquitetura", handle: "@caiomenezesarquitetura", specialty: "Residencial Contemporâneo & Suítes" },
  { name: "Leela Arquitetura Criativa", handle: "@leelaarquitetura", specialty: "Reformas Completas no Itaigara & Salvador" },
  { name: "Lis Machado Arquitetura", handle: "@lismachado.arq", specialty: "Minimalismo & Portas Invisíveis" },
  { name: "Mariana Almeida Arquitetura", handle: "@marianalmeida.arq", specialty: "Interiores & Clínicas Infantis/Saúde" },
  { name: "Milcent Arquitetura", handle: "@milcentarquitetura", specialty: "Projetos Residenciais Assinados" },
  { name: "Milena Brito Arquitetura", handle: "@arq.milenabrito", specialty: "Arquitetura Hospitalar & Clínicas Premium" },
  { name: "Mostra Casas Conceito & Prima", handle: "Salvador — BA", specialty: "Mostras Oficiais & Empreendimentos Triple A" },
];

export default async function ParceirosPage() {
  const portfolioPhotos = await prisma.siteContentItem.findMany({
    where: { section: "PORTFOLIO", isPublished: true },
    take: 6,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-20">
      {/* ARQUITETOS ESPECIFICADORES PARCEIROS EM SALVADOR */}
      <section className="space-y-8">
        <div className="max-w-3xl space-y-3">
          <span className="text-xs uppercase tracking-[0.22em] text-dluxo-bronze font-semibold inline-flex items-center gap-2">
            <Award className="w-4 h-4" />
            Reconhecimento no Mercado Soteropolitano
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl text-dluxo-sand">
            Arquitetos Parceiros &amp; Fornecedores Homologados
          </h1>
          <p className="text-sm sm:text-base text-dluxo-stone leading-relaxed">
            A precisão executiva da DLUXO materializa projetos assinados por grandes nomes
            da arquitetura e design de interiores da Bahia, combinando curadoria livre das
            melhores indústrias do mundo.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ARCHITECT_OFFICES.map((arq) => (
            <div
              key={arq.name}
              className="rounded-2xl border border-white/10 bg-dluxo-charcoal p-5 space-y-1.5 hover:border-dluxo-bronze/40 transition"
            >
              <div className="font-serif text-xl text-dluxo-sand font-semibold">
                {arq.name}
              </div>
              <div className="text-xs text-dluxo-bronze font-medium">{arq.handle}</div>
              <div className="text-xs text-dluxo-stone pt-1">{arq.specialty}</div>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-dluxo-bronze/30 bg-dluxo-graphite p-7 sm:p-9 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="text-xs uppercase tracking-wider text-dluxo-bronze font-bold">
              Canal VIP para Escritórios de Arquitetura
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl text-dluxo-sand">
              Deseja compatibilizar um projeto autoral com a engenharia DLUXO?
            </h3>
            <p className="text-sm text-dluxo-sand/80 max-w-2xl">
              Atendimento técnico direto no Caminho das Árvores ou via Google Meet para
              viabilizar curvas, lâminas naturais, laca, Metalon e prazos rigorosos.
            </p>
          </div>
          <Link
            href="/agendar-reuniao"
            className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider hover:bg-dluxo-bronzeLight transition"
          >
            <Video className="w-4 h-4" />
            Agendar Reunião Técnica
          </Link>
        </div>
      </section>

      {/* FORNECEDORES */}
      <section className="space-y-6">
        <h2 className="font-serif text-3xl text-dluxo-sand">
          Indústrias &amp; Tecnologias Homologadas
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {BRANDS.map((b) => (
            <div
              key={b.name}
              className="rounded-2xl border border-white/10 bg-dluxo-charcoal p-6 space-y-2"
            >
              <Handshake className="w-5 h-5 text-dluxo-bronze" />
              <h3 className="font-serif text-2xl text-dluxo-sand">{b.name}</h3>
              <p className="text-xs sm:text-sm text-dluxo-stone">{b.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* VITRINE VISUAL VIVA DO @dluxomoveisplanejados */}
      <section id="instagram" className="space-y-8 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-[0.22em] text-dluxo-bronze font-semibold">
              749+ Publicações de Acervo Real
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-dluxo-sand mt-1 flex items-center gap-3">
              <Instagram className="w-7 h-7 text-dluxo-bronze" />
              @dluxomoveisplanejados
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://www.instagram.com/dluxomoveisplanejados/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 text-xs font-semibold text-dluxo-sand hover:border-dluxo-bronze transition"
            >
              Abrir Perfil no Instagram ↗
            </a>
            <Link
              href="/insight"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider"
            >
              <Compass className="w-4 h-4" />
              Analisar Meu Projeto
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
          {portfolioPhotos.map((item) => {
            const parsed = readJson<Record<string, any>>(item.bodyJson, {});
            return (
              <a
                key={item.id}
                href={parsed.instagramUrl || "https://www.instagram.com/dluxomoveisplanejados/"}
                target="_blank"
                rel="noreferrer"
                className="group rounded-2xl overflow-hidden border border-white/10 bg-dluxo-charcoal relative aspect-square block"
              >
                {item.coverImage && (
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-90 flex flex-col justify-end p-4">
                  <div className="text-[10px] uppercase tracking-wider text-dluxo-bronzeLight font-bold">
                    {parsed.architect}
                  </div>
                  <div className="font-serif text-base sm:text-lg text-dluxo-sand leading-snug">
                    {item.title}
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
