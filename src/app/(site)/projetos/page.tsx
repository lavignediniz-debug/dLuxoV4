import type { Metadata } from "next";
import Link from "next/link";
import { BarraFixa } from "@/components/novo/BarraFixa";
import { botaoPrincipal, titulo } from "@/components/novo/estilo";
import { EXEMPLOS } from "@/components/novo/exemplos";
import { OBRAS } from "@/components/novo/fotos";
import { GradeDeObras } from "@/components/novo/GradeDeObras";

export const metadata: Metadata = {
  title: "Obras · dLuxo Móveis Planejados em Salvador",
  description: "Cozinhas, salas, suítes, escritórios e recepções em marcenaria sob medida, feitos pela dLuxo em Salvador.",
};

export default function Obras() {
  return (
    <main>
      <div className="bg-[#a9a7a9] px-[var(--margem)] pb-10 pt-10 md:pb-14 md:pt-16">
        <h1 className="text-5xl leading-[1.08] sm:text-7xl" style={titulo}>
          Feito por nós.
        </h1>
        <nav aria-label="Obras por categoria" className="mt-8 flex flex-wrap gap-x-7">
          {EXEMPLOS.map(({ slug, titulo: nome }) => (
            <Link
              key={slug}
              href={`/exemplos/${slug}`}
              className="inline-flex min-h-[44px] items-center underline-offset-[6px] hover:underline"
            >
              {nome}
            </Link>
          ))}
        </nav>
      </div>

      <GradeDeObras obras={OBRAS} />

      <section className="mt-16 bg-[#dddcdd] px-[var(--margem)] py-20 md:py-28">
        <h2 className="text-4xl leading-[1.08] sm:text-6xl" style={titulo}>
          Quanto custaria o seu?
        </h2>
        <Link href="/orcamento" className={`${botaoPrincipal} mt-9`}>
          Fazer orçamento grátis
        </Link>
      </section>
      <BarraFixa />
    </main>
  );
}
