import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Building2, CheckCircle2, Compass, Instagram } from "lucide-react";
import { readJson } from "@/lib/json-field";

export const dynamic = "force-dynamic";

export default async function ProjetosPage() {
  const projects = await prisma.siteContentItem.findMany({
    where: { section: "PORTFOLIO", isPublished: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs uppercase tracking-[0.22em] text-dluxo-bronze font-semibold">
          Acervo Real Executado em Salvador &amp; Bahia
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl text-dluxo-sand">
          Portfólio de Obras Assinadas DLUXO
        </h1>
        <p className="text-sm sm:text-base text-dluxo-stone leading-relaxed">
          Conheça projetos reais fotografados executados pela DLUXO em parceria com
          renomados escritórios de arquitetura da Bahia, Mostras Casas Conceito e
          empreendimentos Triple A.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {projects.map((p) => {
          const meta = readJson<Record<string, any>>(p.bodyJson, {});
          return (
            <div
              key={p.id}
              className="rounded-3xl border border-white/10 bg-dluxo-charcoal overflow-hidden flex flex-col justify-between group hover:border-dluxo-bronze/50 transition"
            >
              <div>
                {p.coverImage && (
                  <div className="h-64 overflow-hidden relative bg-dluxo-obsidian">
                    <img
                      src={p.coverImage}
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/75 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider text-dluxo-bronzeLight border border-white/10">
                      {p.category}
                    </span>
                  </div>
                )}

                <div className="p-6 space-y-3">
                  {meta.architect && (
                    <div className="text-xs text-dluxo-bronze font-semibold">
                      Projeto: {meta.architect}
                    </div>
                  )}
                  <h2 className="font-serif text-2xl text-dluxo-sand">{p.title}</h2>
                  <p className="text-xs sm:text-sm text-dluxo-stone leading-relaxed">
                    {p.subtitle}
                  </p>
                  <div className="space-y-2 pt-2">
                    {(meta.highlights || []).map((h: string, i: number) => (
                      <div
                        key={i}
                        className="flex items-start gap-2 text-xs text-dluxo-sand/85"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-dluxo-bronze shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-white/10 text-xs text-dluxo-stone flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-dluxo-bronze" />
                  {meta.location || "Salvador — BA"}
                </span>
                {meta.instagramUrl && (
                  <a
                    href={meta.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-dluxo-bronzeLight hover:underline"
                  >
                    <Instagram className="w-3.5 h-3.5" /> Post original
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl border border-dluxo-bronze/30 bg-dluxo-graphite p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="font-serif text-2xl text-dluxo-sand">
            Tem um projeto assinado pelo seu arquiteto para orçar em Salvador?
          </h3>
          <p className="text-xs sm:text-sm text-dluxo-sand/80 mt-1">
            Descubra gratuitamente na tela do site as 5 faixas de mercado e recomendações técnicas para até 4 ambientes.
          </p>
        </div>
        <Link
          href="/insight"
          className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider"
        >
          <Compass className="w-4 h-4" />
          Analisar Meu Projeto Agora
        </Link>
      </div>
    </div>
  );
}
