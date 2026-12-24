import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BarraFixa } from "@/components/novo/BarraFixa";
import { botaoPrincipal, titulo } from "@/components/novo/estilo";
import { EXEMPLOS } from "@/components/novo/exemplos";
import { GradeDeObras } from "@/components/novo/GradeDeObras";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return EXEMPLOS.map(({ slug }) => ({ slug }));
}

const achar = async (params: Props["params"]) => {
  const { slug } = await params;
  return EXEMPLOS.find((c) => c.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await achar(params);
  if (!c) return {};
  return {
    title: `${c.titulo} · dLuxo Móveis Planejados em Salvador`,
    description: `${c.texto} Marcenaria sob medida feita pela dLuxo em Salvador.`,
  };
}

export default async function Exemplos({ params }: Props) {
  const c = await achar(params);
  if (!c) notFound();
  return (
    <main>
      <div className="bg-[#a9a7a9] px-[var(--margem)] pb-10 pt-10 md:pb-14 md:pt-16">
        <h1 className="text-5xl leading-[1.08] sm:text-7xl" style={titulo}>
          {c.titulo}
        </h1>
        <p className="mt-4 max-w-2xl text-xl">{c.texto}</p>
        <nav aria-label="Outras categorias" className="mt-8 flex flex-wrap gap-x-7">
          {EXEMPLOS.map(({ slug, titulo: nome }) => (
            <Link
              key={slug}
              href={`/exemplos/${slug}`}
              aria-current={slug === c.slug ? "page" : undefined}
              className="inline-flex min-h-[44px] items-center underline-offset-[6px] hover:underline aria-[current=page]:underline"
            >
              {nome}
            </Link>
          ))}
        </nav>
      </div>

      <GradeDeObras obras={c.fotos} />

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
