import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { BookOpen, CheckCircle2, Compass } from "lucide-react";
import { readJson } from "@/lib/json-field";

export const dynamic = "force-dynamic";

export default async function DicasENoticiasPage() {
  const articles = await prisma.siteContentItem.findMany({
    where: { section: "BLOG_POST", isPublished: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs uppercase tracking-[0.22em] text-dluxo-bronze font-semibold">
          Educação Técnica · Marcenaria Clara
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl text-dluxo-sand">
          Notícias, Guias de Obra &amp; Dicas DLUXO
        </h1>
        <p className="text-sm sm:text-base text-dluxo-stone leading-relaxed">
          Orientações diretas da nossa engenharia para ajudar você a planejar sua obra
          em Salvador sem armadilhas, comparar orçamentos de forma justa e valorizar seu
          projeto arquitetônico.
        </p>
      </div>

      <div className="space-y-7">
        {articles.map((art) => {
          const parsed = readJson<Record<string, any>>(art.bodyJson, {});
          return (
            <article
              key={art.id}
              className="rounded-3xl border border-white/10 bg-dluxo-charcoal p-7 sm:p-9 space-y-5"
            >
              <div className="flex items-center gap-3 text-xs text-dluxo-bronze">
                <BookOpen className="w-4 h-4" />
                <span className="uppercase tracking-wider font-semibold">
                  {art.category}
                </span>
                {parsed.readTime && (
                  <span className="text-dluxo-stone">· Leitura de {parsed.readTime}</span>
                )}
              </div>

              <h2 className="font-serif text-2xl sm:text-3xl text-dluxo-sand">
                {art.title}
              </h2>
              <p className="text-sm sm:text-base text-dluxo-sand/85 leading-relaxed">
                {art.subtitle}
              </p>

              <div className="rounded-2xl bg-dluxo-obsidian/60 border border-white/5 p-5 space-y-2.5">
                <div className="text-xs uppercase tracking-wider text-dluxo-bronzeLight font-bold">
                  Pontos-Chave para a Sua Obra:
                </div>
                {(parsed.takeaways || []).map((t: string, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-dluxo-sand/85"
                  >
                    <CheckCircle2 className="w-4 h-4 text-dluxo-bronze shrink-0 mt-0.5" />
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      <div className="rounded-3xl border border-dluxo-bronze/35 bg-dluxo-graphite p-8 text-center space-y-4">
        <h3 className="font-serif text-2xl sm:text-3xl text-dluxo-sand">
          Quer receber essas orientações aplicadas diretamente à planta da sua casa?
        </h3>
        <Link
          href="/insight"
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider hover:bg-dluxo-bronzeLight transition"
        >
          <Compass className="w-4 h-4" />
          Abrir Diagnóstico Gratuito DLUXO Insight
        </Link>
      </div>
    </div>
  );
}
