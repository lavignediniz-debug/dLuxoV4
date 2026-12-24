import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BarraFixa } from "@/components/novo/BarraFixa";
import { botaoPrincipal, titulo } from "@/components/novo/estilo";
import { Credito } from "@/components/novo/Credito";
import { OBRAS } from "@/components/novo/fotos";

export const metadata: Metadata = {
  title: "Obras · dLuxo Móveis Planejados em Salvador",
  description: "Cozinhas, salas, suítes, escritórios e recepções em marcenaria sob medida, feitos pela dLuxo em Salvador.",
};

export default function Obras() {
  return (
    <main>
      <div className="bg-[#a9a7a9] px-[var(--margem)] pb-14 pt-10 md:pb-20 md:pt-16">
        <h1 className="text-5xl leading-[1.08] sm:text-7xl" style={titulo}>
          Feito por nós.
        </h1>
      </div>

      <div className="columns-1 gap-[clamp(12px,1.6vw,26px)] px-[var(--margem)] pt-[clamp(12px,1.6vw,26px)] sm:columns-2 lg:columns-3">
        {OBRAS.map(({ foto, titulo: nome, detalhe, credito }, i) => (
          <figure key={nome} className="mb-9 break-inside-avoid">
            <div className="relative">
              <Image
                src={foto}
                alt={`${nome}. ${detalhe}`}
                priority={i === 0}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="h-auto w-full"
              />
              <Credito nome={credito} />
            </div>
            <figcaption className="pt-3 leading-snug">
              {nome}
              <span className="block text-[#5b5a5c]">{detalhe}</span>
            </figcaption>
          </figure>
        ))}
      </div>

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
