import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  Compass,
  ShieldCheck,
  Droplets,
  Sparkles,
  Video,
  ArrowRight,
  Layers,
  CheckCircle2,
  Ruler,
  Award,
} from "lucide-react";
import { readJson } from "@/lib/json-field";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const portfolio = await prisma.siteContentItem.findMany({
    where: { section: "PORTFOLIO", isPublished: true },
    take: 6,
  });

  const tips = await prisma.siteContentItem.findMany({
    where: { section: "BLOG_POST", isPublished: true },
    take: 3,
  });

  return (
    <div className="space-y-24 pb-24">
      {/* HERO MANIFESTO EDITORIAL DLUXO SIGNATURE */}
      <section className="relative overflow-hidden border-b border-dluxo-bronze/20 bg-gradient-to-b from-dluxo-charcoal via-dluxo-obsidian to-dluxo-obsidian pt-14 pb-24">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,#B89158_0%,transparent_52%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full border border-dluxo-bronze/40 bg-dluxo-graphite/70 text-xs text-dluxo-bronzeLight mb-6">
            <Award className="w-3.5 h-3.5 text-dluxo-bronze" />
            <span>
              Mostra Casas Conceito · Sublime Horto House · Caminho das Árvores, Salvador
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight">
                Marcenaria arquitetônica{" "}
                <span className="bronze-gradient-text">100% sob medida</span> para
                projetos assinados em Salvador.
              </h1>
              <p className="text-base sm:text-lg text-dluxo-sand/80 leading-relaxed max-w-2xl">
                Lâminas naturais, laca acetinada, serralheria fina em Metalon, ferragens{" "}
                <strong>Blum</strong>, vedação obrigatória nos <strong>4 topos</strong> e
                blindagem hídrica com <strong>Placa WFP</strong> — posicionada de{" "}
                <strong className="text-dluxo-bronzeLight">20% a 30% abaixo</strong>{" "}
                das franquias moduladas de vitrine.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/insight"
                  className="inline-flex items-center gap-3 px-6 py-4 rounded-xl bg-dluxo-bronze text-dluxo-obsidian font-bold text-sm uppercase tracking-wider hover:bg-dluxo-bronzeLight transition shadow-xl shadow-dluxo-bronze/20"
                >
                  <Compass className="w-5 h-5" />
                  Analisar Meu Projeto no DLUXO Insight
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/showroom-virtual"
                  className="inline-flex items-center gap-2.5 px-6 py-4 rounded-xl border border-dluxo-bronze/35 bg-dluxo-charcoal/80 text-dluxo-sand text-sm font-semibold hover:border-dluxo-bronze transition"
                >
                  Showroom Virtual de Obras Reais
                </Link>
              </div>

              {/* FAIXA DE MOSAICO REAL DE OBRAS */}
              <div className="grid grid-cols-3 gap-3 pt-4 max-w-xl">
                <div className="rounded-xl overflow-hidden border border-white/10 h-24 relative group">
                  <img
                    src="/portfolio/living-lamina-rogerio-menezes.jpg"
                    alt="Living em Lâmina Natural — Rogério Menezes"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-black/65 px-2 py-1 text-[10px] text-dluxo-sand truncate">
                    Lâmina Natural · Rogério Menezes
                  </div>
                </div>
                <div className="rounded-xl overflow-hidden border border-white/10 h-24 relative group">
                  <img
                    src="/portfolio/gourmet-amadeirado-vr-arq.jpg"
                    alt="Espaço Gourmet — VR Arquitetura"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-black/65 px-2 py-1 text-[10px] text-dluxo-sand truncate">
                    Gourmet Iluminado · VR Arq.
                  </div>
                </div>
                <div className="rounded-xl overflow-hidden border border-white/10 h-24 relative group">
                  <img
                    src="/portfolio/detalhe-interno-blum.jpg"
                    alt="Engenharia Interna Blum DLUXO"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-black/65 px-2 py-1 text-[10px] text-dluxo-sand truncate">
                    Engenharia Interna · Blum
                  </div>
                </div>
              </div>
            </div>

            {/* CARD PRÉVIA INTERATIVA DLUXO INSIGHT */}
            <div className="lg:col-span-5">
              <div className="glass-panel rounded-2xl p-6 sm:p-7 space-y-5 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[11px] uppercase tracking-[0.2em] text-dluxo-bronze font-semibold">
                      Exclusivo no Site · Sem PDF Solto
                    </span>
                    <h2 className="font-serif text-2xl text-dluxo-sand mt-0.5">
                      DLUXO Insight
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
                    Gratuito · 1 a 3 min
                  </span>
                </div>

                <p className="text-sm text-dluxo-sand/80 leading-relaxed">
                  Suba a planta baixa (com ao menos 1 referência de medida) + vistas 3D
                  de até <strong>4 ambientes</strong> e receba aqui mesmo no site um
                  diagnóstico completo por ambiente:
                </p>

                <ul className="space-y-3 text-xs sm:text-sm text-dluxo-sand/90">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-dluxo-bronze shrink-0 mt-0.5" />
                    <span>
                      <strong>As 5 faixas reais de mercado em Salvador (R$)</strong> para
                      comparar com os orçamentos que você está recebendo;
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-dluxo-bronze shrink-0 mt-0.5" />
                    <span>
                      <strong>Raio-X Marcenaria vs. Modulado</strong> apontando o que cada
                      empresa consegue ou não fazer no seu desenho;
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-dluxo-bronze shrink-0 mt-0.5" />
                    <span>
                      <strong>Guia Duplo de Sonho:</strong> onde economizar mantendo a
                      estética ou onde aplicar upgrades diferenciados;
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-dluxo-bronze shrink-0 mt-0.5" />
                    <span>
                      <strong>Orientação de Estágio de Obra (Pré-Pintura)</strong> +
                      Checklist para pedir ao seu arquiteto.
                    </span>
                  </li>
                </ul>

                <Link
                  href="/insight"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-dluxo-sand text-dluxo-obsidian text-xs font-bold uppercase tracking-wider hover:bg-dluxo-bronzeLight transition"
                >
                  Iniciar Diagnóstico Online Agora
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GALERIA DE PROJETOS REAIS FOTOGRAFADOS EM SALVADOR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-[0.22em] text-dluxo-bronze font-semibold">
              Acervo Real Executado pela DLUXO
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-dluxo-sand mt-1">
              Obras Assinadas pelos Principais Arquitetos da Bahia
            </h2>
          </div>
          <Link
            href="/projetos"
            className="inline-flex items-center gap-2 text-sm text-dluxo-bronzeLight hover:underline"
          >
            Ver todas as 12 obras em detalhe <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portfolio.map((item) => {
            const parsed = readJson<Record<string, any>>(item.bodyJson, {});
            return (
              <div
                key={item.id}
                className="rounded-3xl border border-white/10 bg-dluxo-charcoal overflow-hidden flex flex-col justify-between group hover:border-dluxo-bronze/50 transition"
              >
                <div>
                  {item.coverImage && (
                    <div className="h-60 overflow-hidden relative bg-dluxo-obsidian">
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/75 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider text-dluxo-bronzeLight border border-white/10">
                        {item.category}
                      </span>
                    </div>
                  )}
                  <div className="p-6 space-y-2.5">
                    {parsed.architect && (
                      <div className="text-xs text-dluxo-bronze font-semibold">
                        Arq.: {parsed.architect}
                      </div>
                    )}
                    <h3 className="font-serif text-2xl text-dluxo-sand">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-dluxo-stone leading-relaxed">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between text-xs text-dluxo-stone">
                  <span>{parsed.location}</span>
                  <Link href="/projetos" className="text-dluxo-bronzeLight hover:underline">
                    Ficha técnica →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* POR QUE A DLUXO SUPERA OS DOIS EXTREMOS DE SALVADOR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-3xl">
          <span className="text-xs uppercase tracking-[0.22em] text-dluxo-bronze font-semibold">
            Posicionamento Claro no Caminho das Árvores
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-dluxo-sand mt-2">
            Por que você gasta menos escolhendo engenharia local de alto padrão?
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-white/10 bg-dluxo-charcoal p-6 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
              Extremo 1 · Risco Oculto
            </span>
            <h3 className="font-serif text-2xl text-dluxo-sand">
              Marcenarias Pequenas Informais
            </h3>
            <p className="text-sm text-dluxo-stone leading-relaxed">
              Deixam <strong>topos ocultos sem fita</strong> (que incham e mofam no clima
              úmido de Salvador), usam prateleiras finas de 15mm que embarrigam, esquecem
              desempenadores em portas altas e comprometem o prazo da mudança.
            </p>
          </div>

          <div className="rounded-2xl border-2 border-dluxo-bronze bg-gradient-to-b from-dluxo-graphite to-dluxo-charcoal p-6 space-y-3 shadow-xl shadow-dluxo-bronze/10">
            <span className="text-xs font-bold uppercase tracking-wider text-dluxo-bronzeLight">
              Ponto Ótimo · Editorial DLUXO Signature
            </span>
            <h3 className="font-serif text-2xl text-dluxo-sand">
              Alto Padrão Local Sob Medida
            </h3>
            <p className="text-sm text-dluxo-sand/85 leading-relaxed">
              <strong>100% investido no seu projeto:</strong> referência 18mm, vedação nos
              4 topos + ABS 1mm, lâmina natural, laca, Metalon, opções{" "}
              <strong>WFP &amp; Naval Resinado</strong> e ferragens Blum/Häfele — custando{" "}
              <strong>20% a 30% menos</strong> que franquias.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-dluxo-charcoal p-6 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Extremo 2 · Sobrecusto de Franquia
            </span>
            <h3 className="font-serif text-2xl text-dluxo-sand">
              Grifes Moduladas de Vitrine
            </h3>
            <p className="text-sm text-dluxo-stone leading-relaxed">
              Embutem <strong>25% a 45% de royalties, vitrine e frete de 3.000 km do Sul</strong>.
              Muitas linhas usam MDP nas caixas internas e levam até 45 dias para repor
              uma peça avariada no transporte.
            </p>
          </div>
        </div>
      </section>

      {/* DIFERENCIAIS DE ENGENHARIA + DICAS & GOOGLE MEET */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="rounded-3xl border border-dluxo-bronze/25 bg-dluxo-charcoal p-8 sm:p-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-2">
            <Droplets className="w-7 h-7 text-dluxo-bronze" />
            <h3 className="font-serif text-xl text-dluxo-sand">
              Placa WFP &amp; Naval Resinado
            </h3>
            <p className="text-xs sm:text-sm text-dluxo-stone leading-relaxed">
              Soluções reais contra água, vapor e maresia: Hidrófugo, Compensado Naval
              Resinado e tecnologia WFP 100% impermeável.
            </p>
          </div>
          <div className="space-y-2">
            <ShieldCheck className="w-7 h-7 text-dluxo-bronze" />
            <h3 className="font-serif text-xl text-dluxo-sand">
              4 Topos Selados + ABS 1mm
            </h3>
            <p className="text-xs sm:text-sm text-dluxo-stone leading-relaxed">
              Vedação integral inclusive nas faces ocultas contra alvenaria e piso,
              eliminando infiltração de umidade e mofo.
            </p>
          </div>
          <div className="space-y-2">
            <Ruler className="w-7 h-7 text-dluxo-bronze" />
            <h3 className="font-serif text-xl text-dluxo-sand">
              Medição na Pré-Pintura
            </h3>
            <p className="text-xs sm:text-sm text-dluxo-stone leading-relaxed">
              Orientamos fechar a medição fina com pedras e gesso prontos na pré-pintura,
              garantindo encaixe milimétrico sem réguas largas.
            </p>
          </div>
          <div className="space-y-2">
            <Layers className="w-7 h-7 text-dluxo-bronze" />
            <h3 className="font-serif text-xl text-dluxo-sand">
              Liberdade de Especificação
            </h3>
            <p className="text-xs sm:text-sm text-dluxo-stone leading-relaxed">
              Blum, Häfele, Hettich, FGVTN, Rometal, Flora MDF, Duratex, Arauco,
              Guararapes, Laca PU e Metalon sob medida.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 grid grid-cols-1 gap-4">
            {tips.map((post) => (
              <Link
                key={post.id}
                href="/dicas-e-noticias"
                className="block rounded-2xl border border-white/10 bg-dluxo-charcoal p-5 hover:border-dluxo-bronze/50 transition"
              >
                <span className="text-[11px] uppercase tracking-wider text-dluxo-bronze font-semibold">
                  {post.category}
                </span>
                <h3 className="font-serif text-xl text-dluxo-sand mt-1">
                  {post.title}
                </h3>
                <p className="text-xs text-dluxo-stone mt-1">{post.subtitle}</p>
              </Link>
            ))}
          </div>

          <div className="lg:col-span-5 rounded-3xl border border-dluxo-bronze/35 bg-dluxo-graphite p-7 space-y-4">
            <Sparkles className="w-6 h-6 text-dluxo-bronze" />
            <h3 className="font-serif text-3xl text-dluxo-sand">
              Reunião Online Google Meet
            </h3>
            <p className="text-sm text-dluxo-sand/85 leading-relaxed">
              Alinhe seu projeto executivo com nossa engenharia no Caminho das Árvores sem
              sair de casa ou junto ao seu arquiteto.
            </p>
            <Link
              href="/agendar-reuniao"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider hover:bg-dluxo-bronzeLight transition"
            >
              <Video className="w-4 h-4" />
              Agendar Sala Google Meet
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
