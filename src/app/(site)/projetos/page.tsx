import type { Metadata } from "next";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { readJson } from "@/lib/json-field";
import { botaoPrincipal, serif } from "@/components/novo/estilo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projetos · dLuxo Marcenaria sob medida em Salvador",
  description: "Projetos de marcenaria sob medida executados pela dLuxo com arquitetos de Salvador e da Bahia.",
};

export default async function ProjetosPage() {
  const projetos = await prisma.siteContentItem.findMany({
    where: { section: "PORTFOLIO", isPublished: true, coverImage: { not: null } },
    orderBy: { createdAt: "asc" },
  });

  return (
    <main className="mx-auto max-w-6xl px-5 pt-16 pb-28 sm:px-8 sm:pt-24">
      <p className="text-xs uppercase tracking-[0.2em] text-[#8A877F]">Feitos por nós</p>
      <h1 className="mt-6 max-w-3xl text-5xl leading-[1.04] tracking-tight sm:text-6xl" style={serif}>
        Projetos
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#1E1E1C]/75">
        Marcenaria executada com arquitetos de Salvador e da Bahia.
      </p>

      <div className="mt-16 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {projetos.map((p) => {
          const meta = readJson<{ architect?: string; location?: string }>(p.bodyJson, {});
          const arquiteto = meta.architect?.replace(/\s*\(@[^)]*\)/, "");
          return (
            <figure key={p.id}>
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#E9E3D8]">
                <Image
                  src={p.coverImage!}
                  alt={p.title}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition duration-700 hover:scale-[1.02]"
                />
              </div>
              <figcaption className="mt-4">
                <div className="text-xl" style={serif}>
                  {p.title}
                </div>
                <div className="mt-1 text-sm text-[#8A877F]">
                  {[arquiteto, meta.location].filter(Boolean).join(" · ")}
                </div>
              </figcaption>
            </figure>
          );
        })}
      </div>

      <section className="mt-28 border-t border-[#1E1E1C]/15 pt-14">
        <h2 className="max-w-3xl text-4xl tracking-tight sm:text-5xl" style={serif}>
          Quanto custaria o seu?
        </h2>
        <a href="/orcamento" className={`${botaoPrincipal} mt-8`}>
          Fazer meu orçamento grátis <span aria-hidden>→</span>
        </a>
      </section>
    </main>
  );
}
